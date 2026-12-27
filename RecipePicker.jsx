// A pop-up window for choosing a recipe for a meal slot in the planner.
// Closes with the Close button, the Escape key or a click on the dark background.

import { useEffect, useMemo, useRef, useState } from 'react'
import { categories, recipes } from '../data/catalog.js'
import SafeImage from './SafeImage.jsx'
import { formatMinutes } from '../utils/format.js'

export default function RecipePicker({ day, meal, onPick, onClose }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  const results = useMemo(() => {
    const text = query.trim().toLowerCase()
    return recipes.filter(
      (recipe) =>
        (category === 'all' || recipe.categorySlug === category) &&
        (!text || recipe.name.toLowerCase().includes(text))
    )
  }, [query, category])

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="picker-title">
        <div className="modal-header">
          <div>
            <span className="label">Meal planner</span>
            <h2 id="picker-title">
              Choose {meal.toLowerCase()} for {day}
            </h2>
          </div>
          <button type="button" className="button button-outline" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modal-tools">
          <label className="visually-hidden" htmlFor="picker-search">Search recipes</label>
          <input
            id="picker-search"
            ref={inputRef}
            type="search"
            className="field-input"
            placeholder="Search recipes"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <label className="visually-hidden" htmlFor="picker-category">Filter by category</label>
          <select
            id="picker-category"
            className="field-input"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>
        </div>

        <ul className="picker-list">
          {results.length === 0 && <li className="picker-empty">No recipes match your search.</li>}
          {results.map((recipe) => (
            <li key={recipe.slug}>
              <button type="button" className="picker-item" onClick={() => onPick(recipe)}>
                <SafeImage src={recipe.image} alt="" aria-hidden="true" />
                <span className="picker-item-text">
                  <strong>{recipe.name}</strong>
                  <small>{recipe.category} · {formatMinutes(recipe.totalTime)}</small>
                </span>
                <span className="picker-item-action">Add</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
