// The list of recipes saved by the logged-in user.
// Used both on the Saved Recipes page and in the "Your Saved Recipes" tab of the profile.
// Both read the same `saved` list from AppContext, so they always match.

import { recipes } from '../data/catalog.js'
import { useApp } from '../context/AppContext.jsx'
import RecipeCard from './RecipeCard.jsx'
import LoginPrompt from './LoginPrompt.jsx'

export default function SavedRecipes() {
  const { user, saved } = useApp()

  if (!user) {
    return (
      <LoginPrompt
        title="Log in to see your saved recipes"
        text="Saved recipes belong to your account, so you can find them again on any visit."
      />
    )
  }

  // Keep the saved order (most recently saved first)
  const items = saved.map((slug) => recipes.find((recipe) => recipe.slug === slug)).filter(Boolean)

  if (items.length === 0) {
    return (
      <div className="empty-panel">
        <h3>You have not saved any recipes yet</h3>
        <p>Tap Save on any recipe and it will be kept here for you.</p>
        <a href="#/recipes" className="button button-primary">Explore recipes</a>
      </div>
    )
  }

  return (
    <>
      <p className="results-count saved-count" aria-live="polite">
        <strong>{items.length}</strong> saved {items.length === 1 ? 'recipe' : 'recipes'}
      </p>
      <div className="recipe-grid">
        {items.map((recipe) => (
          <RecipeCard key={recipe.slug} recipe={recipe} savedLabel="Remove" />
        ))}
      </div>
    </>
  )
}
