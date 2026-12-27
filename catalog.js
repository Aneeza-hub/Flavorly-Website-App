// Builds the final lists the website uses: `categories` and `recipes`.
// Every recipe gets its photo, slug, category and total time.

import { rawCategories } from './categories.js'
import recipesByCategory from './recipes/index.js'
import { getRecipeImage } from '../utils/images.js'
import { blogFallbackRecipe } from './blogs.js'

export const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const recipes = rawCategories.flatMap((category) =>
  (recipesByCategory[category.slug] || []).map((recipe) => ({
    ...recipe,
    slug: slugify(recipe.name),
    category: category.name,
    categorySlug: category.slug,
    totalTime: recipe.prep + recipe.cook,
    image: getRecipeImage(category.folder, recipe.file, recipe.name),
  }))
)

export const categories = rawCategories.map((category) => {
  const inCategory = recipes.filter((recipe) => recipe.categorySlug === category.slug)
  const cover = inCategory.find((recipe) => recipe.name === category.cover) || inCategory[0]
  return { ...category, count: inCategory.length, image: cover ? cover.image : '' }
})

export const getRecipe = (slug) => recipes.find((recipe) => recipe.slug === slug)
export const getCategory = (slug) => categories.find((category) => category.slug === slug)

export const featuredSlugs = [
  'chicken-biryani',
  'french-toast',
  'chocolate-lava-cake',
  'crispy-chicken-burger',
  'grilled-chicken-bowl',
  'chicken-lasagna',
  'chicken-karahi',
  'tiramisu',
]

// Picture for a community recipe: uploaded photo first, then the starter recipe photo,
// then the photo of its category.
export function getPostImage(post) {
  if (post.photo) return post.photo
  if (post.image && post.image.startsWith('data:')) return post.image
  const cover = post.coverRecipe && getRecipe(post.coverRecipe)
  if (cover) return cover.image
  const category = categories.find((item) => item.name === post.category)
  return category ? category.image : post.image || ''
}

// Picture for a blog: uploaded cover first, then a starter photo, then one chosen by category.
export function getBlogImage(blog) {
  if (blog.cover) return blog.cover
  const cover = getRecipe(blog.coverRecipe || blogFallbackRecipe[blog.category] || 'chicken-karahi')
  return cover ? cover.image : ''
}
