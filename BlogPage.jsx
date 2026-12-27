// Food Blog main page: published blogs with search and category filters.

import { useMemo, useState } from 'react'
import { getBlogImage } from '../data/catalog.js'
import { blogCategories, seedBlogs } from '../data/blogs.js'
import { useApp } from '../context/AppContext.jsx'
import SafeImage from '../components/SafeImage.jsx'
import Avatar from '../components/Avatar.jsx'
import { formatDate, readingTime } from '../utils/format.js'

export default function BlogPage() {
  const { blogs, getAuthor, user } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const published = useMemo(
    () =>
      [...blogs, ...seedBlogs]
        .filter((blog) => blog.published)
        .sort((a, b) => (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt)),
    [blogs]
  )

  const visible = published.filter((blog) => {
    const text = query.trim().toLowerCase()
    return (
      (category === 'All' || blog.category === category) &&
      (!text ||
        blog.title.toLowerCase().includes(text) ||
        blog.description.toLowerCase().includes(text) ||
        getAuthor(blog.ownerId).name.toLowerCase().includes(text))
    )
  })

  return (
    <>
      <section className="page-header">
        <div className="container blog-header">
          <div>
            <p className="label">Food blog</p>
            <h1>Stories, techniques and kitchen wisdom</h1>
            <p className="page-lead">
              Read what other home cooks have to say about food, and share your own ideas with the community.
            </p>
          </div>
          <a href={user ? '#/blog/write' : '#/login'} className="button button-primary button-large">
            Write a blog
          </a>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="results-bar">
            <div className="chip-filter" role="group" aria-label="Filter blogs by category">
              {['All', ...blogCategories].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip-toggle ${category === item ? 'is-on' : ''}`}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="search-box">
              <label htmlFor="blog-search" className="visually-hidden">Search blogs</label>
              <input
                id="blog-search"
                type="search"
                className="field-input"
                placeholder="Search blogs or authors"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          <p className="results-count blog-count" aria-live="polite">
            Showing <strong>{visible.length}</strong> {visible.length === 1 ? 'blog' : 'blogs'}
          </p>

          {visible.length > 0 ? (
            <div className="blog-grid">
              {visible.map((blog) => {
                const author = getAuthor(blog.ownerId)
                return (
                  <article className="blog-card" key={blog.id}>
                    <a href={`#/blog/${blog.id}`} className="blog-card-link">
                      <div className="blog-card-media">
                        <SafeImage src={getBlogImage(blog)} alt={blog.title} />
                      </div>
                      <div className="blog-card-body">
                        <span className="label">{blog.category}</span>
                        <h2>{blog.title}</h2>
                        <p>{blog.description}</p>
                      </div>
                    </a>
                    <p className="author-line blog-card-author">
                      <Avatar person={author} />
                      <span>
                        {author.username ? (
                          <a href={`#/u/${author.username}`} className="author-link">{author.name}</a>
                        ) : (
                          author.name
                        )}
                        <span className="article-meta"> · {formatDate(blog.publishedAt || blog.createdAt)} · {readingTime(blog.content)}</span>
                      </span>
                    </p>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No blogs found</h2>
              <p>Try a different word or category.</p>
              <button type="button" className="button button-primary" onClick={() => { setQuery(''); setCategory('All') }}>
                Show all blogs
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
