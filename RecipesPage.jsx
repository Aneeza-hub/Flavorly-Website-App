// Explore Recipes: category tiles act as filters, plus a search box.

import { useMemo, useState } from 'react'
import { categories, getCategory, recipes } from '../data/catalog.js'
import RecipeCard from '../components/RecipeCard.jsx'
import SafeImage from '../components/SafeImage.jsx'

export default function RecipesPage({ categorySlug }) {
  const [query, setQuery] = useState('')
  const active = categorySlug && getCategory(categorySlug) ? categorySlug : 'all'
  const activeCategory = getCategory(active)

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase()
    return recipes.filter(
      (recipe) =>
        (active === 'all' || recipe.categorySlug === active) &&
        (!text ||
          recipe.name.toLowerCase().includes(text) ||
          recipe.category.toLowerCase().includes(text))
    )
  }, [active, query])

  const clearAll = () => {
    setQuery('')
    window.location.hash = '#/recipes'
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <p className="label">Explore recipes</p>
          <h1>{activeCategory ? activeCategory.name : 'Explore our kitchen'}</h1>
          <p className="page-lead">
            {activeCategory
              ? activeCategory.description
              : 'Seven collections, thirty-five recipes. Choose a category or search for something specific.'}
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="filter-grid" role="group" aria-label="Filter recipes by category">
            <a
              href="#/recipes"
              className={`filter-tile filter-tile-all ${active === 'all' ? 'active' : ''}`}
              aria-current={active === 'all' ? 'true' : undefined}
            >
              <span className="filter-all-number">{recipes.length}</span>
              <span className="filter-name">All Recipes</span>
            </a>
            {categories.map((category) => (
              <a
                key={category.slug}
                href={`#/recipes/c/${category.slug}`}
                className={`filter-tile ${active === category.slug ? 'active' : ''}`}
                aria-current={active === category.slug ? 'true' : undefined}
              >
                <SafeImage src={category.image} alt="" aria-hidden="true" />
                <span className="filter-name">
                  {category.name}
                  <small>{category.count} recipes</small>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="results-bar">
            <p className="results-count" aria-live="polite">
              Showing <strong>{visible.length}</strong> {visible.length === 1 ? 'recipe' : 'recipes'}
              {activeCategory ? ` in ${activeCategory.name}` : ''}
            </p>
            <div className="search-box">
              <label htmlFor="recipe-search" className="visually-hidden">
                Search recipes
              </label>
              <input
                id="recipe-search"
                type="search"
                className="field-input"
                placeholder="Search recipes, e.g. pasta"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          {visible.length > 0 ? (
            <div className="recipe-grid">
              {visible.map((recipe) => (
                <RecipeCard key={recipe.slug} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No recipes found</h2>
              <p>Try a different word or choose another category.</p>
              <button type="button" className="button button-primary" onClick={clearAll}>
                Show all recipes
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
