// A full recipe page: photo, details, ingredients, steps, tips and related recipes.

import { useState } from 'react'
import { getRecipe, recipes } from '../data/catalog.js'
import { useApp } from '../context/AppContext.jsx'
import RecipeCard from '../components/RecipeCard.jsx'
import SafeImage from '../components/SafeImage.jsx'
import SaveButton from '../components/SaveButton.jsx'
import { days, formatMinutes, meals } from '../utils/format.js'

export default function RecipeDetailPage({ slug }) {
  const recipe = getRecipe(slug)
  const { setMeal, notify } = useApp()
  const [checked, setChecked] = useState({})
  const [showPlanner, setShowPlanner] = useState(false)
  const [day, setDay] = useState('Monday')
  const [meal, setMealChoice] = useState('Dinner')

  if (!recipe) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>Recipe not found</h1>
          <p>We could not find that recipe. It may have been moved.</p>
          <a href="#/recipes" className="button button-primary">Back to all recipes</a>
        </div>
      </section>
    )
  }

  const related = recipes
    .filter((item) => item.categorySlug === recipe.categorySlug && item.slug !== recipe.slug)
    .slice(0, 4)

  const addToPlanner = (event) => {
    event.preventDefault()
    setMeal(day, meal, recipe.slug)
    notify(`${recipe.name} added to ${day} ${meal.toLowerCase()}`)
    setShowPlanner(false)
  }

  const facts = [
    ['Prep time', formatMinutes(recipe.prep)],
    ['Cook time', formatMinutes(recipe.cook)],
    ['Servings', String(recipe.servings)],
    ['Difficulty', recipe.level],
  ]

  return (
    <>
      <section className="recipe-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <a href="#/recipes">Explore Recipes</a>
            <span aria-hidden="true">/</span>
            <a href={`#/recipes/c/${recipe.categorySlug}`}>{recipe.category}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{recipe.name}</span>
          </nav>

          <div className="recipe-hero-grid">
            <div className="recipe-hero-photo">
              <SafeImage src={recipe.image} alt={recipe.name} loading="eager" />
            </div>

            <div className="recipe-hero-copy">
              <p className="label">{recipe.category}</p>
              <h1>{recipe.name}</h1>
              <p className="recipe-description">{recipe.desc}</p>

              <dl className="facts">
                {facts.map(([term, value]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="recipe-actions">
                <SaveButton recipe={recipe} variant="large" />
                <button
                  type="button"
                  className="button button-outline"
                  aria-expanded={showPlanner}
                  onClick={() => setShowPlanner(!showPlanner)}
                >
                  Add to meal planner
                </button>
              </div>

              {showPlanner && (
                <form className="planner-inline" onSubmit={addToPlanner}>
                  <div>
                    <label htmlFor="plan-day">Day</label>
                    <select id="plan-day" className="field-input" value={day} onChange={(e) => setDay(e.target.value)}>
                      {days.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="plan-meal">Meal</label>
                    <select id="plan-meal" className="field-input" value={meal} onChange={(e) => setMealChoice(e.target.value)}>
                      {meals.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </div>
                  <button type="submit" className="button button-primary">Add to plan</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container method-grid">
          <aside className="ingredients">
            <h2>Ingredients</h2>
            <p className="hint">Tick items off as you gather them. Serves {recipe.servings}.</p>
            <ul>
              {recipe.ingredients.map((item, index) => {
                const id = `ingredient-${index}`
                return (
                  <li key={id}>
                    <input
                      id={id}
                      type="checkbox"
                      checked={!!checked[id]}
                      onChange={() => setChecked({ ...checked, [id]: !checked[id] })}
                    />
                    <label htmlFor={id}>{item}</label>
                  </li>
                )
              })}
            </ul>
          </aside>

          <div className="method">
            <h2>Method</h2>
            <ol className="steps">
              {recipe.steps.map((step, index) => (
                <li key={index}>
                  <span className="step-number" aria-hidden="true">{index + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>

            <div className="tips">
              <h3>Cooking tips</h3>
              <ul>
                {recipe.tips.map((tip) => <li key={tip}>{tip}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-heading">
              <p className="label">Keep exploring</p>
              <h2>More from {recipe.category}</h2>
            </div>
            <div className="recipe-grid">
              {related.map((item) => <RecipeCard key={item.slug} recipe={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
