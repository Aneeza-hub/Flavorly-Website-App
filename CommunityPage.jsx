// Community: browse shared recipes and (when logged in) share your own.
// Owners can edit or delete their own recipes.

import { useState } from 'react'
import { getCategory, getPostImage } from '../data/catalog.js'
import { seedPosts } from '../data/community.js'
import { useApp } from '../context/AppContext.jsx'
import SafeImage from '../components/SafeImage.jsx'
import Avatar from '../components/Avatar.jsx'
import RecipeForm from '../components/RecipeForm.jsx'
import DeleteButton from '../components/DeleteButton.jsx'
import LoginPrompt from '../components/LoginPrompt.jsx'

export default function CommunityPage() {
  const { posts, addPost, removePost, user, owns, getAuthor, notify } = useApp()
  const [justAdded, setJustAdded] = useState(null)

  const allPosts = [...posts, ...seedPosts]

  const share = (values) => {
    const category = getCategory(values.categorySlug)
    const id = `user-${Date.now()}`
    addPost({
      id,
      title: values.title,
      category: category.name,
      photo: values.photo,
      description: values.description,
      ingredients: values.ingredients,
      instructions: values.instructions,
    })
    setJustAdded(id)
    notify('Your recipe has been shared with the community')
    document.getElementById('shared-recipes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <p className="label">Community</p>
          <h1>Recipes from our kitchen table to yours</h1>
          <p className="page-lead">
            Discover dishes shared by other home cooks, and add your own family favourite for others to try.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container community-grid">
          <div id="shared-recipes" className="community-feed">
            <h2 className="feed-title">Shared recipes <span>({allPosts.length})</span></h2>
            <button
              type="button"
              className="button button-outline jump-share"
              onClick={() => document.getElementById('share-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              Share your own recipe
            </button>

            {allPosts.map((post) => {
              const author = getAuthor(post.ownerId, post.author)
              const mine = owns(post)
              return (
                <article key={post.id} className={`post ${justAdded === post.id ? 'is-new' : ''}`}>
                  <div className="post-media">
                    <SafeImage src={getPostImage(post)} alt={post.title} />
                  </div>
                  <div className="post-body">
                    <p className="label">{post.category}</p>
                    <h3><a href={`#/community/recipe/${post.id}`}>{post.title}</a></h3>
                    <p className="author-line">
                      <Avatar person={author} />
                      <span>
                        by{' '}
                        {author.username ? (
                          <a href={`#/u/${author.username}`} className="author-link"><strong>{author.name}</strong></a>
                        ) : (
                          <strong>{author.name}</strong>
                        )}
                        {mine && <span className="you-badge">You</span>}
                      </span>
                    </p>
                    <p className="post-description">{post.description}</p>

                    <a href={`#/community/recipe/${post.id}`} className="text-link post-open">
                      Open full recipe <span aria-hidden="true">→</span>
                    </a>

                    <details className="post-details">
                      <summary>View ingredients and method</summary>
                      <div className="post-columns">
                        <div>
                          <h4>Ingredients</h4>
                          <ul>{post.ingredients.map((item, i) => <li key={i}>{item}</li>)}</ul>
                        </div>
                        <div>
                          <h4>Method</h4>
                          <ol>{post.instructions.map((item, i) => <li key={i}>{item}</li>)}</ol>
                        </div>
                      </div>
                    </details>

                    {mine && (
                      <div className="owner-actions">
                        <a href={`#/community/edit/${post.id}`} className="button button-outline button-small">Edit</a>
                        <DeleteButton
                          label="Delete my recipe"
                          what={post.title}
                          onConfirm={() => {
                            removePost(post.id)
                            notify('Your recipe was removed')
                          }}
                        />
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          <aside className="share-panel">
            {user ? (
              <RecipeForm onSubmit={share} resetOnSubmit />
            ) : (
              <LoginPrompt
                title="Share your recipe"
                text="Log in or join Flavorly to share your own recipes. Recipes you share stay linked to your account, so only you can edit or delete them."
              />
            )}
          </aside>
        </div>
      </section>
    </>
  )
}
