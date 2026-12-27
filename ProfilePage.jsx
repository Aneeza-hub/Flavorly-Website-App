// Profile pages.
//   #/profile, #/profile/recipes, #/profile/plans, #/profile/blogs  -> your own profile (login needed)
//   #/u/<username>                                                    -> public profile of any cook

import { getBlogImage, getPostImage, getRecipe } from '../data/catalog.js'
import { seedBlogs } from '../data/blogs.js'
import { seedPosts } from '../data/community.js'
import { useApp } from '../context/AppContext.jsx'
import Avatar from '../components/Avatar.jsx'
import LoginPrompt from '../components/LoginPrompt.jsx'
import ManageCard from '../components/ManageCard.jsx'
import DeleteButton from '../components/DeleteButton.jsx'
import SavedRecipes from '../components/SavedRecipes.jsx'
import { days, formatDate, meals } from '../utils/format.js'

const tabs = [
  { id: 'recipes', label: 'My Recipes' },
  { id: 'plans', label: 'My Meal Plans' },
  { id: 'blogs', label: 'My Blogs' },
  { id: 'saved', label: 'Your Saved Recipes' },
]

function PlanSummary({ plan }) {
  const count = Object.keys(plan.entries).filter((key) => getRecipe(plan.entries[key])).length
  return (
    <div className="plan-week" role="table" aria-label={`${plan.name} weekly schedule`}>
      {days.map((day) => (
        <div className="plan-week-row" role="row" key={day}>
          <strong role="rowheader">{day.slice(0, 3)}</strong>
          {meals.map((meal) => {
            const recipe = getRecipe(plan.entries[`${day}|${meal}`])
            return (
              <span key={meal} role="cell" className={recipe ? '' : 'is-empty'}>
                <small>{meal}</small>
                {recipe ? recipe.name : 'Not planned'}
              </span>
            )
          })}
        </div>
      ))}
      <p className="plan-week-count">{count} of 21 meals planned</p>
    </div>
  )
}

export default function ProfilePage({ username, tab = 'recipes' }) {
  const {
    user, owns, posts, blogs, plans, getUserByUsername, removePost, removeBlog,
    createPlan, deletePlan, guestPlan, notify,
  } = useApp()

  const isMine = !username
  if (isMine && !user) {
    return (
      <section className="section">
        <div className="container narrow">
          <LoginPrompt
            title="Log in to see your profile"
            text="Your profile keeps your recipes, meal plans and blogs together in one place."
          />
        </div>
      </section>
    )
  }

  const person = isMine ? user : getUserByUsername(username)
  if (!person) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>Profile not found</h1>
          <p>We could not find anyone with the username “{username}”.</p>
          <a href="#/community" className="button button-primary">Visit the community</a>
        </div>
      </section>
    )
  }

  const own = !!user && person.id === user.id
  const activeTab = tabs.some((item) => item.id === tab) ? tab : 'recipes'
  const showTabs = isMine

  const personRecipes = [...posts, ...seedPosts].filter((post) => post.ownerId === person.id)
  const personBlogs = [...blogs, ...seedBlogs].filter(
    (blog) => blog.ownerId === person.id && (isMine || blog.published)
  )

  const recipesSection = (
    <div className="profile-section">
      {!showTabs && <h2>Recipes by {person.name.split(' ')[0]}</h2>}
      {personRecipes.length === 0 ? (
        <div className="empty-panel">
          <h3>{own ? 'You have not shared a recipe yet' : 'No recipes shared yet'}</h3>
          {own && (
            <>
              <p>Share a family favourite with the Flavorly community.</p>
              <a href="#/community" className="button button-primary">Share a recipe</a>
            </>
          )}
        </div>
      ) : (
        <div className="manage-grid">
          {personRecipes.map((post) => (
            <ManageCard
              key={post.id}
              image={getPostImage(post)}
              title={post.title}
              label={post.category}
              href={`#/community/recipe/${post.id}`}
              editHref={owns(post) ? `#/community/edit/${post.id}` : undefined}
              onDelete={
                owns(post)
                  ? () => {
                      removePost(post.id)
                      notify('Your recipe was removed')
                    }
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  )

  const blogsSection = (
    <div className="profile-section">
      {!showTabs && <h2>Blogs by {person.name.split(' ')[0]}</h2>}
      {own && showTabs && (
        <div className="profile-section-bar">
          <a href="#/blog/write" className="button button-primary">Write a blog</a>
        </div>
      )}
      {personBlogs.length === 0 ? (
        <div className="empty-panel">
          <h3>{own ? 'You have not written a blog yet' : 'No blogs published yet'}</h3>
          {own && (
            <>
              <p>Tell a food story, share a technique or write down a kitchen tip.</p>
              <a href="#/blog/write" className="button button-primary">Write your first blog</a>
            </>
          )}
        </div>
      ) : (
        <div className="manage-grid">
          {personBlogs.map((blog) => (
            <ManageCard
              key={blog.id}
              image={getBlogImage(blog)}
              title={blog.title}
              label={blog.category}
              badge={blog.published ? undefined : 'Draft'}
              meta={blog.published ? `Published ${formatDate(blog.publishedAt || blog.createdAt)}` : 'Not published yet'}
              href={`#/blog/${blog.id}`}
              editHref={owns(blog) ? `#/blog/edit/${blog.id}` : undefined}
              onDelete={
                owns(blog)
                  ? () => {
                      removeBlog(blog.id)
                      notify('Your blog was deleted')
                    }
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  )

  const plansSection = (
    <div className="profile-section">
      <div className="profile-section-bar">
        <button
          type="button"
          className="button button-primary"
          onClick={() => {
            const id = createPlan(`Plan ${plans.length + 1}`, plans.length === 0 ? guestPlan : {})
            window.location.hash = `#/planner/${id}`
          }}
        >
          New meal plan
        </button>
      </div>
      {plans.length === 0 ? (
        <div className="empty-panel">
          <h3>You have no saved meal plans</h3>
          <p>Create a weekly plan and it will appear here.</p>
        </div>
      ) : (
        <div className="plan-list">
          {plans.map((plan) => (
            <article className="plan-card" key={plan.id}>
              <header>
                <div>
                  <h3>{plan.name}</h3>
                  <p className="manage-meta">Updated {formatDate(plan.updatedAt)}</p>
                </div>
                <div className="manage-actions">
                  <a href={`#/planner/${plan.id}`} className="button button-outline button-small">View</a>
                  <a href={`#/planner/${plan.id}`} className="button button-outline button-small">Edit</a>
                  <DeleteButton
                    what={plan.name}
                    onConfirm={() => {
                      deletePlan(plan.id)
                      notify(`Deleted ${plan.name}`)
                    }}
                  />
                </div>
              </header>
              <PlanSummary plan={plan} />
            </article>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <>
      <section className="profile-header">
        <div className="container profile-header-grid">
          <Avatar person={person} size="xl" />
          <div className="profile-info">
            <p className="label">{own ? 'My profile' : 'Flavorly cook'}</p>
            <h1>{person.name}</h1>
            <p className="profile-username">@{person.username}{person.location ? ` · ${person.location}` : ''}</p>
            {person.bio ? (
              <p className="profile-bio">{person.bio}</p>
            ) : (
              own && <p className="profile-bio is-muted">Add a short bio so other cooks can get to know you.</p>
            )}
            {(person.interests?.length > 0 || person.cuisines?.length > 0) && (
              <ul className="chip-list" aria-label="Cooking interests and favourite cuisines">
                {[...(person.interests || []), ...(person.cuisines || [])].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {own && (
              <a href="#/profile/edit" className="button button-outline profile-edit">Edit profile</a>
            )}
          </div>
          <dl className="profile-stats">
            <div><dt>Recipes</dt><dd>{personRecipes.length}</dd></div>
            <div><dt>Blogs</dt><dd>{personBlogs.filter((blog) => blog.published).length}</dd></div>
            {isMine && <div><dt>Meal plans</dt><dd>{plans.length}</dd></div>}
          </dl>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          {showTabs ? (
            <>
              <nav className="tabs" aria-label="Profile sections">
                {tabs.map((item) => (
                  <a
                    key={item.id}
                    href={`#/profile/${item.id}`}
                    className={activeTab === item.id ? 'active' : ''}
                    aria-current={activeTab === item.id ? 'page' : undefined}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              {activeTab === 'recipes' && recipesSection}
              {activeTab === 'plans' && plansSection}
              {activeTab === 'blogs' && blogsSection}
              {activeTab === 'saved' && <SavedRecipes />}
            </>
          ) : (
            <>
              {recipesSection}
              {blogsSection}
              <p className="hint public-note">Meal plans are private and are not shown on public profiles.</p>
            </>
          )}
        </div>
      </section>
    </>
  )
}
