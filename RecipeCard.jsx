// A clickable recipe card. The whole photo and title link to the recipe page;
// the Save button sits on top and works independently.

import SafeImage from './SafeImage.jsx'
import SaveButton from './SaveButton.jsx'
import { formatMinutes } from '../utils/format.js'

export default function RecipeCard({ recipe, savedLabel }) {
  return (
    <article className="recipe-card">
      <a href={`#/recipe/${recipe.slug}`} className="recipe-card-link">
        <div className="recipe-card-media">
          <SafeImage src={recipe.image} alt={recipe.name} />
        </div>
        <div className="recipe-card-body">
          <span className="label">{recipe.category}</span>
          <h3>{recipe.name}</h3>
          <p className="recipe-card-meta">
            {formatMinutes(recipe.totalTime)} · {recipe.level}
          </p>
        </div>
      </a>
      <div className="recipe-card-save">
        <SaveButton recipe={recipe} savedLabel={savedLabel} />
      </div>
    </article>
  )
}
