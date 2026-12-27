// A single blog. Published blogs are public; drafts can only be opened by their owner.

import { getBlogImage } from '../data/catalog.js'
import { seedBlogs } from '../data/blogs.js'
import { useApp } from '../context/AppContext.jsx'
import BlogArticle from '../components/BlogArticle.jsx'
import DeleteButton from '../components/DeleteButton.jsx'

export default function BlogDetailPage({ id }) {
  const { blogs, owns, getAuthor, removeBlog, notify } = useApp()
  const blog = [...blogs, ...seedBlogs].find((item) => item.id === id)

  if (!blog || (!blog.published && !owns(blog))) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>Blog not found</h1>
          <p>This blog may have been deleted, or it is a draft that only its author can see.</p>
          <a href="#/blog" className="button button-primary">Back to the food blog</a>
        </div>
      </section>
    )
  }

  const mine = owns(blog)

  return (
    <section className="section section-tight">
      <div className="container article-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#/blog">Food Blog</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{blog.title}</span>
        </nav>

        {mine && (
          <div className="owner-bar">
            <span>{blog.published ? 'You published this blog.' : 'This is your draft. Only you can see it.'}</span>
            <div className="manage-actions">
              <a href={`#/blog/edit/${blog.id}`} className="button button-outline button-small">Edit</a>
              <DeleteButton
                label="Delete blog"
                what={blog.title}
                onConfirm={() => {
                  removeBlog(blog.id)
                  notify('Your blog was deleted')
                  window.location.hash = '#/profile/blogs'
                }}
              />
            </div>
          </div>
        )}

        <BlogArticle
          title={blog.title}
          category={blog.category}
          description={blog.description}
          content={blog.content}
          image={getBlogImage(blog)}
          author={getAuthor(blog.ownerId)}
          date={blog.publishedAt || blog.createdAt}
          draft={!blog.published}
        />

        <a href="#/blog" className="button button-outline">Back to the food blog</a>
      </div>
    </section>
  )
}
