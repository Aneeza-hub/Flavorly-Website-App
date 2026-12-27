export const defaultFilters = { query: '', category: 'all', level: 'Any', time: 0, sort: 'recommended' }

// Search matches the recipe name, category and ingredients.
export function filterRecipes(recipes, { query, category, level, time, sort }) {
  const text = query.trim().toLowerCase()
  const list = recipes.filter(
    (recipe) =>
      (category === 'all' || recipe.categorySlug === category) &&
      (level === 'Any' || recipe.level === level) &&
      (!time || (recipe.totalTime != null && recipe.totalTime <= time)) &&
      (!text || [recipe.name, recipe.category, ...recipe.ingredients].some((value) => value.toLowerCase().includes(text)))
  )
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'quickest') list.sort((a, b) => (a.totalTime ?? Infinity) - (b.totalTime ?? Infinity))
  // Recommended: recipes whose name matches come before ingredient-only matches.
  if (sort === 'recommended' && text) list.sort((a, b) => b.name.toLowerCase().includes(text) - a.name.toLowerCase().includes(text))
  return list
}
