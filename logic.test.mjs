// Run with: npm test   (Node's built-in test runner, no extra packages)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createReducer, initialState, userDataOf, usernameFrom } from '../src/context/reducer.js'
import { aisleFor, buildGroceryList } from '../src/utils/grocery.js'
import { validateAuth, validateRecipe } from '../src/utils/validate.js'
import { defaultFilters, filterRecipes } from '../src/utils/search.js'
import recipesByCategory from '../src/data/recipes/index.js'
import { rawCategories } from '../src/data/categories.js'
import { slugify } from '../src/utils/format.js'

const recipes = rawCategories.flatMap((c) => recipesByCategory[c.slug].map((r) => ({ ...r, id: slugify(r.name), categorySlug: c.slug, category: c.name, totalTime: r.prep + r.cook })))
const builtIn = (id) => recipes.find((r) => r.id === id)
const reduce = createReducer(builtIn)
const run = (state, ...actions) => actions.reduce(reduce, state)
const account = (id) => ({ type: 'signup', user: { id, email: `${id}@x.com`, username: id, name: id } })
const list = (state) => buildGroceryList(userDataOf(state), builtIn)
const items = (state) => list(state).sections.flatMap((s) => s.data)

test('website data: 7 categories, 35 recipes, unique ids, complete fields', () => {
  assert.equal(rawCategories.length, 7)
  assert.equal(recipes.length, 35)
  assert.equal(new Set(recipes.map((r) => r.id)).size, 35)
  for (const r of recipes) assert.ok(r.name && r.desc && r.ingredients.length && r.steps.length && r.level, r.name)
})

test('search and filters', () => {
  const find = (patch) => filterRecipes(recipes, { ...defaultFilters, ...patch })
  assert.equal(find({ query: ' BIRYANI ' })[0].id, 'chicken-biryani')
  assert.equal(find({ category: 'desi-pakistani' }).length, 5)
  assert.ok(find({ time: 20 }).every((r) => r.totalTime <= 20))
  assert.ok(find({ level: 'Hard' }).every((r) => r.level === 'Hard'))
  assert.equal(find({ query: 'zzzz' }).length, 0)
})

test('saved recipes and meal plans are separate per account', () => {
  let state = run(initialState, account('a'), { type: 'toggleSave', id: 'tiramisu' }, { type: 'setMeal', day: 'Monday', meal: 'Dinner', id: 'tiramisu' })
  state = run(state, { type: 'logout' }, account('b'))
  assert.deepEqual(userDataOf(state).saved, [])
  assert.deepEqual(userDataOf(state).plan, {})
  state = run(state, { type: 'login', id: 'a' })
  assert.deepEqual(userDataOf(state).saved, ['tiramisu'])
  assert.equal(userDataOf(state).plan['Monday|Dinner'], 'tiramisu')
  assert.deepEqual(userDataOf(run(state, { type: 'toggleSave', id: 'tiramisu' })).saved, [])
})

test('guests cannot change account data', () => {
  assert.equal(run(initialState, { type: 'toggleSave', id: 'tiramisu' }), initialState)
})

test('data survives a JSON round trip (what restarting the app does)', () => {
  const state = run(initialState, account('a'), { type: 'toggleSave', id: 'tiramisu' })
  const restored = reduce(initialState, { type: 'hydrate', state: JSON.parse(JSON.stringify(state)) })
  assert.deepEqual(restored, state)
})

test('grocery list follows the plan: combine, tick, remove, restore, custom', () => {
  let state = run(initialState, account('a'), { type: 'setMeal', day: 'Monday', meal: 'Breakfast', id: 'french-toast' })
  const count = builtIn('french-toast').ingredients.length
  assert.equal(list(state).total, count)
  state = run(state, { type: 'toggleGrocery', item: items(state)[0] })
  assert.equal(list(state).done, 1)
  const ticked = items(state).find((i) => i.checked)
  state = run(state, { type: 'setMeal', day: 'Tuesday', meal: 'Breakfast', id: 'french-toast' })
  assert.equal(items(state).find((i) => i.key === ticked.key).count, 2)
  assert.equal(list(state).done, 0, 'needing more un-ticks the item')
  state = run(state, { type: 'removeGrocery', item: items(state)[0] })
  assert.equal(list(state).removedCount, 1)
  state = run(state, { type: 'restoreRemovedGrocery' }, { type: 'addGrocery', id: 'x', name: 'Foil' })
  assert.equal(list(state).total, count + 1)
  state = run(state, { type: 'clearPlan' })
  assert.deepEqual(items(state).map((i) => i.name), ['Foil'])
})

test('common ingredients land in sensible aisles', () => {
  const expect = { '2 large eggs': 'Dairy & Eggs', '1 kg chicken pieces, bone-in': 'Meat & Poultry', '2 large onions, thinly sliced': 'Fruit & Vegetables', '2 tbsp biryani masala': 'Spices, Sauces & Pantry', '1 tbsp ginger-garlic paste': 'Spices, Sauces & Pantry', '2 tbsp butter': 'Dairy & Eggs', '5 garlic cloves, minced': 'Fruit & Vegetables', '200 g egg noodles': 'Bakery, Rice & Pasta', '500 g minced chicken': 'Meat & Poultry' }
  for (const [line, aisle] of Object.entries(expect)) assert.equal(aisleFor(line), aisle, line)
})

test('own recipes: publish, edit, delete cleans up; others cannot touch them', () => {
  const recipe = { id: 'r1', name: 'Test', ingredients: ['a', 'b'], steps: ['1', '2'] }
  let state = run(initialState, account('a'), { type: 'addRecipe', recipe, createdAt: 'now' })
  state = run(state, account('b'), { type: 'toggleSave', id: 'r1' }, { type: 'setMeal', day: 'Monday', meal: 'Lunch', id: 'r1' })
  assert.equal(run(state, { type: 'deleteRecipe', id: 'r1' }), state)
  assert.equal(run(state, { type: 'updateRecipe', id: 'r1', patch: { name: 'Hacked' } }).recipes[0].name, 'Test')
  state = run(state, { type: 'login', id: 'a' }, { type: 'deleteRecipe', id: 'r1' })
  assert.equal(state.recipes.length, 0)
  assert.deepEqual(state.userData.b.saved, [])
  assert.deepEqual(state.userData.b.plan, {})
})

test('likes and comments', () => {
  let state = run(initialState, account('a'), { type: 'toggleLike', id: 'seed-1' }, { type: 'addComment', id: 'seed-1', comment: { id: 'c1', text: 'Nice' } })
  assert.deepEqual(state.likes['seed-1'], ['a'])
  assert.equal(state.comments['seed-1'].length, 1)
  state = run(state, account('b'), { type: 'deleteComment', id: 'seed-1', commentId: 'c1' })
  assert.equal(state.comments['seed-1'].length, 1, 'only the writer can delete')
})

test('validation and usernames', () => {
  assert.deepEqual(Object.keys(validateAuth('signup', { name: '', email: 'bad', password: '123' })), ['name', 'email', 'password'])
  assert.deepEqual(validateAuth('login', { email: 'a@b.co', password: 'x' }), {})
  const empty = validateRecipe({ name: '', desc: '', categorySlug: '', prep: '', cook: 'x', servings: '0', level: '', ingredients: [''], steps: [''] })
  assert.equal(Object.keys(empty).length, 9)
  assert.equal(usernameFrom('Sara Ali', new Set(['sara.ali'])), 'sara.ali2')
})
