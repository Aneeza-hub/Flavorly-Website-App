// Weekly meal planner: Monday to Sunday, three meals a day.

import { useState } from 'react'
import { getRecipe } from '../data/catalog.js'
import { useApp } from '../context/AppContext.jsx'
import RecipePicker from '../components/RecipePicker.jsx'
import SafeImage from '../components/SafeImage.jsx'
import { days, formatMinutes, meals } from '../utils/format.js'

export default function PlannerPage() {const { guestPlan: plan, setMeal, removeMeal, clearPlan, notify } = useApp()
  
  const [picking, setPicking] = useState(null) // { day, meal }
  const [confirmClear, setConfirmClear] = useState(false)

  const planned = Object.keys(plan).filter((key) => getRecipe(plan[key])).length
  const total = days.length * meals.length
  // JS: Sunday = 0, so shift to Monday = 0
  const todayName = days[(new Date().getDay() + 6) % 7]

  const choose = (recipe) => {
    setMeal(picking.day, picking.meal, recipe.slug)
    notify(`${recipe.name} added to ${picking.day} ${picking.meal.toLowerCase()}`)
    setPicking(null)
  }

  const remove = (day, meal, name) => {
    removeMeal(day, meal)
    notify(`Removed ${name} from ${day} ${meal.toLowerCase()}`)
  }

  const clearWeek = () => {
    if (!confirmClear) {
      setConfirmClear(true)
      return
    }
    clearPlan()
    setConfirmClear(false)
    notify('Your weekly plan has been cleared')
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <p className="label">Meal planner</p>
          <h1>Your week on a plate</h1>
          <p className="page-lead">
            Pick breakfast, lunch and dinner for each day. Your plan is saved automatically in this browser.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="planner-summary">
            <div>
              <strong>{planned}</strong> of {total} meals planned
              <div
                className="progress"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={planned}
                aria-label="Meals planned this week"
              >
                <span style={{ width: `${(planned / total) * 100}%` }} />
              </div>
            </div>
            <div className="planner-summary-actions">
              {confirmClear && (
                <button type="button" className="text-button" onClick={() => setConfirmClear(false)}>
                  Cancel
                </button>
              )}
              <button
                type="button"
                className={`button ${confirmClear ? 'button-danger' : 'button-outline'}`}
                onClick={clearWeek}
                disabled={planned === 0}
              >
                {confirmClear ? 'Yes, clear the week' : 'Clear week'}
              </button>
            </div>
          </div>

          <div className="week">
            {days.map((day) => (
              <section key={day} className={`day ${day === todayName ? 'is-today' : ''}`} aria-labelledby={`day-${day}`}>
                <h2 id={`day-${day}`} className="day-name">
                  {day}
                  {day === todayName && <span className="today-badge">Today</span>}
                </h2>
                <div className="day-meals">
                  {meals.map((meal) => {
                    const recipe = getRecipe(plan[`${day}|${meal}`])
                    return (
                      <div className="slot" key={meal}>
                        <span className="slot-meal">{meal}</span>
                        {recipe ? (
                          <div className="slot-filled">
                            <SafeImage src={recipe.image} alt="" aria-hidden="true" />
                            <div className="slot-text">
                              <a href={`#/recipe/${recipe.slug}`}>{recipe.name}</a>
                              <small>{formatMinutes(recipe.totalTime)}</small>
                            </div>
                            <button
                              type="button"
                              className="slot-remove"
                              aria-label={`Remove ${recipe.name} from ${day} ${meal}`}
                              onClick={() => remove(day, meal, recipe.name)}
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="slot-empty"
                            onClick={() => setPicking({ day, meal })}
                            aria-label={`Add ${meal.toLowerCase()} for ${day}`}
                          >
                            Add a recipe
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      {picking && (
        <RecipePicker
          day={picking.day}
          meal={picking.meal}
          onPick={choose}
          onClose={() => setPicking(null)}
        />
      )}
    </>
  )
}
