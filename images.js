// Loads every recipe photo from src/assets/recipes/ and finds the right one for a recipe.
// Matching ignores capitalisation, extra spaces and the file extension, so
// "loaded fries .jpg" or "Bihari Role.jpg" are found even if you rename slightly.
// If a photo cannot be found, a tidy placeholder is shown instead of a broken image.

const modules = import.meta.glob(
  '../assets/recipes/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, query: '?url', import: 'default' }
)

const normalise = (text) =>
  text
    .toLowerCase()
    .replace(/\.(jpe?g|png|webp)$/i, '')
    .replace(/\s+/g, ' ')
    .trim()

const byFolderAndName = {}
const byName = {}

Object.entries(modules).forEach(([path, url]) => {
  const parts = path.split('/')
  const file = normalise(parts[parts.length - 1])
  const folder = normalise(parts[parts.length - 2])
  byFolderAndName[`${folder}/${file}`] = url
  if (!byName[file]) byName[file] = []
  byName[file].push(url)
})

export function placeholderImage(label = 'Flavorly') {
  const safe = String(label).replace(/[<>&"']/g, '')
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">` +
    `<rect width="800" height="600" fill="#E5DCC8"/>` +
    `<text x="400" y="310" font-family="Georgia, serif" font-size="38" fill="#2E5B8F" text-anchor="middle">${safe}</text>` +
    `</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function getRecipeImage(folder, file, label) {
  const name = normalise(file)
  const exact = byFolderAndName[`${normalise(folder)}/${name}`]
  if (exact) return exact
  if (byName[name] && byName[name].length === 1) return byName[name][0]
  if (import.meta.env.DEV) {
    console.warn(`[Flavorly] Image not found: "${folder}/${file}". Run: npm run check-images`)
  }
  return placeholderImage(label)
}
