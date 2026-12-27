// Full page for a community recipe (starter recipes and ones users have shared).

import { getPostImage } from '../data/catalog.js'
import { seedPosts } from '../data/community.js'
import { useApp } from '../context/AppContext.jsx'
import SafeImage from '../components/SafeImage.jsx'
import Avatar from '../components/Avatar.jsx'
import DeleteButton from '../components/DeleteButton.jsx'

export default function PostDetailPage({ id }) {
  const { posts, owns, getAuthor, removePost, notify } = useApp()
  const post = [...posts, ...seedPosts].find((item) => item.id === id)

  if (!post) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>Recipe not found</h1>
          <p>This community recipe may have been deleted.</p>
          <a href="#/community" className="button button-primary">Back to the community</a>
        </div>
      </section>
    )
  }

  const author = getAuthor(post.ownerId, post.author)
  const mine = owns(post)

  return (
    <>
      <section className="recipe-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <a href="#/community">Community</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{post.title}</span>
          </nav>

          <div className="recipe-hero-grid">
            <div className="recipe-hero-photo">
              <SafeImage src={getPostImage(post)} alt={post.title} loading="eager" />
            </div>
            <div className="recipe-hero-copy">
              <p className="label">{post.category}</p>
              <h1>{post.title}</h1>
              <p className="author-line">
                <Avatar person={author} />
                <span>
                  Shared by{' '}
                  {author.username ? (
                    <a href={`#/u/${author.username}`} className="author-link"><strong>{author.name}</strong></a>
                  ) : (
                    <strong>{author.name}</strong>
                  )}
                  {mine && <span className="you-badge">You</span>}
                </span>
              </p>
              <p className="recipe-description post-detail-description">{post.description}</p>
              <div className="recipe-actions">
                <a href="#/community" className="button button-outline">Back to the community</a>
                {mine && <a href={`#/community/edit/${post.id}`} className="button button-outline">Edit recipe</a>}
                {mine && (
                  <DeleteButton
                    label="Delete recipe"
                    what={post.title}
                    onConfirm={() => {
                      removePost(post.id)
                      notify('Your recipe was removed')
                      window.location.hash = '#/community'
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container method-grid">
          <aside className="ingredients">
            <h2>Ingredients</h2>
            <ul>
              {post.ingredients.map((item, index) => (
                <li key={index}>
                  <input id={`post-ingredient-${index}`} type="checkbox" />
                  <label htmlFor={`post-ingredient-${index}`}>{item}</label>
                </li>
              ))}
            </ul>
          </aside>
          <div className="method">
            <h2>Method</h2>
            <ol className="steps">
              {post.instructions.map((step, index) => (
                <li key={index}>
                  <span className="step-number" aria-hidden="true">{index + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  )
}
