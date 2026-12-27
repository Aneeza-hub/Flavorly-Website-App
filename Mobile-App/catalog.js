// The website's recipes, categories, community recipes and blogs, shaped for the app.
import { rawCategories } from './categories.js'
import recipesByCategory from './recipes/index.js'
import { seedPosts, seedUsers } from './community.js'
import { blogCategories, blogFallbackRecipe, seedBlogs } from './blogs.js'
import { recipeImages } from './images.js'
import { slugify } from '../utils/format.js'

export const recipes = rawCategories.flatMap((category) =>
  (recipesByCategory[category.slug] || []).map((recipe) => {
    const slug = slugify(recipe.name)
    return { ...recipe, id: slug, category: category.name, categorySlug: category.slug, totalTime: recipe.prep + recipe.cook, image: recipeImages[slug] }
  })
)

export const categories = rawCategories.map((category) => {
  const list = recipes.filter((recipe) => recipe.categorySlug === category.slug)
  const cover = list.find((recipe) => recipe.name === category.cover) || list[0]
  return { ...category, count: list.length, image: cover.image }
})

export const getCategory = (slug) => categories.find((category) => category.slug === slug)

// Community recipes from the website. They have no times or servings, so none are shown.
export const communityRecipes = seedPosts.map((post) => ({
  id: post.id,
  ownerId: post.ownerId,
  name: post.title,
  desc: post.description,
  category: post.category,
  categorySlug: slugify(post.category),
  ingredients: post.ingredients,
  steps: post.instructions,
  image: recipeImages[post.coverRecipe],
  community: true,
}))

const builtIn = new Map([...recipes, ...communityRecipes].map((recipe) => [recipe.id, recipe]))
export const findBuiltIn = (id) => builtIn.get(id)

// Turns a recipe stored on the phone into the same shape as the built-in ones.
export function hydrateRecipe(stored) {
  const category = getCategory(stored.categorySlug) || categories[0]
  return { ...stored, category: category.name, totalTime: stored.prep + stored.cook, image: stored.photo ? { uri: stored.photo } : category.image, community: true }
}

export const featuredIds = ['chicken-biryani', 'french-toast', 'chocolate-lava-cake', 'crispy-chicken-burger', 'grilled-chicken-bowl', 'chicken-lasagna', 'chicken-karahi', 'tiramisu']

export const blogs = seedBlogs
  .filter((blog) => blog.published)
  .map((blog) => ({ ...blog, image: recipeImages[blog.coverRecipe || blogFallbackRecipe[blog.category] || 'chicken-karahi'] }))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

export { blogCategories, seedUsers, recipeImages }
