export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const meals = ['Breakfast', 'Lunch', 'Dinner']

export function formatMinutes(total) {
  if (total < 60) return `${total} min`
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return minutes === 0 ? `${hours} hr` : `${hours} hr ${minutes} min`
}

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
}

export function readingTime(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.round(words / 200))} min read`
}

export const initialsOf = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')

// JavaScript weeks start on Sunday; the planner starts on Monday.
export const todayName = (date = new Date()) => days[(date.getDay() + 6) % 7]

export const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

export const slugify = (text) =>
  text.toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const slotKey = (day, meal) => `${day}|${meal}`
