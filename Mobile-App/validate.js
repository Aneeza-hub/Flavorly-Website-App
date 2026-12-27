export const USERNAME_PATTERN = /^[a-z0-9._]{3,24}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const BIO_MAX = 200

export function validateAuth(mode, { name = '', email = '', password = '' }) {
  const errors = {}
  if (mode === 'signup' && name.trim().length < 2) errors.name = 'Please enter your full name.'
  if (!email.trim()) errors.email = 'Please enter your email address.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email, for example name@example.com.'
  if (!password) errors.password = 'Please enter your password.'
  else if (mode === 'signup' && password.length < 8) errors.password = 'Use at least 8 characters.'
  return errors
}

const isWhole = (value, min, max) => /^\d+$/.test(String(value).trim()) && Number(value) >= min && Number(value) <= max

export function validateRecipe(form) {
  const errors = {}
  if (form.name.trim().length < 3) errors.name = 'Give your recipe a title of at least 3 characters.'
  if (form.desc.trim().length < 20) errors.desc = `Write at least 20 characters (${form.desc.trim().length} so far).`
  if (!form.categorySlug) errors.categorySlug = 'Choose a category.'
  if (!isWhole(form.prep, 0, 1440)) errors.prep = 'Minutes, 0 to 1440.'
  if (!isWhole(form.cook, 0, 1440)) errors.cook = 'Minutes, 0 to 1440.'
  if (!isWhole(form.servings, 1, 100)) errors.servings = '1 to 100.'
  if (!form.level) errors.level = 'Choose a difficulty.'
  if (form.ingredients.filter((item) => item.trim()).length < 2) errors.ingredients = 'Add at least 2 ingredients.'
  if (form.steps.filter((item) => item.trim()).length < 2) errors.steps = 'Add at least 2 steps.'
  return errors
}
