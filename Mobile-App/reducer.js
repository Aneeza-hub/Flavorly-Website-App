// All app data and every change to it. Pure functions only, so it can be tested with Node.
import { slotKey } from '../utils/format.js'
import { ingredientsFromPlan } from '../utils/grocery.js'

export const emptyUserData = () => ({ saved: [], plan: {}, grocery: { checked: {}, hidden: {}, custom: [] } })

export const initialState = {
  version: 1,
  onboarded: false,
  sessionId: null,
  users: [],
  recipes: [], // recipes shared from this phone
  posts: [], // community posts written on this phone
  likes: {}, // { itemId: [userId] }
  comments: {}, // { itemId: [{ id, userId, text, createdAt }] }
  userData: {}, // { userId: { saved, plan, grocery } }  private to each account
}

export function usernameFrom(name, taken) {
  let base = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 20)
  if (base.length < 3) base = 'cook'
  let username = base
  let count = 1
  while (taken.has(username)) username = `${base}${++count}`
  return username
}

export const currentUser = (state) => state.users.find((user) => user.id === state.sessionId) || null
export const userDataOf = (state, id = state.sessionId) => (id && state.userData[id]) || emptyUserData()

// Change the logged-in user's private data. Does nothing for guests.
function mine(state, change) {
  if (!currentUser(state)) return state
  const data = userDataOf(state)
  return { ...state, userData: { ...state.userData, [state.sessionId]: change(data) } }
}

// Forget ticks and removals for ingredients that are no longer planned.
function withPlan(data, plan, findRecipe) {
  const needed = new Set(ingredientsFromPlan(plan, findRecipe).map((item) => item.key))
  const keep = (map) => Object.fromEntries(Object.entries(map).filter(([key]) => needed.has(key)))
  return { ...data, plan, grocery: { ...data.grocery, checked: keep(data.grocery.checked), hidden: keep(data.grocery.hidden) } }
}

const without = (object, key) => {
  const next = { ...object }
  delete next[key]
  return next
}

export function createReducer(findBuiltIn) {
  return function reducer(state, action) {
    const user = currentUser(state)
    const find = (id) => findBuiltIn(id) || state.recipes.find((recipe) => recipe.id === id)

    switch (action.type) {
      case 'hydrate':
        return { ...initialState, ...action.state }
      case 'onboarded':
        return { ...state, onboarded: true }

      case 'signup':
        if (state.users.some((item) => item.email === action.user.email)) return state
        return { ...state, onboarded: true, users: [...state.users, action.user], sessionId: action.user.id, userData: { ...state.userData, [action.user.id]: emptyUserData() } }
      case 'login':
        return { ...state, onboarded: true, sessionId: action.id }
      case 'logout':
        return { ...state, sessionId: null }
      case 'updateProfile':
        if (!user) return state
        return { ...state, users: state.users.map((item) => (item.id === user.id ? { ...item, ...action.patch } : item)) }

      case 'toggleSave':
        return mine(state, (data) => ({
          ...data,
          saved: data.saved.includes(action.id) ? data.saved.filter((id) => id !== action.id) : [action.id, ...data.saved],
        }))

      case 'setMeal':
        return mine(state, (data) => withPlan(data, { ...data.plan, [slotKey(action.day, action.meal)]: action.id }, find))
      case 'removeMeal':
        return mine(state, (data) => withPlan(data, without(data.plan, slotKey(action.day, action.meal)), find))
      case 'clearPlan':
        return mine(state, (data) => withPlan(data, {}, find))
      case 'restorePlan':
        return mine(state, () => action.data)

      case 'toggleGrocery':
        return mine(state, (data) => {
          const { item } = action
          const grocery = item.custom
            ? { ...data.grocery, custom: data.grocery.custom.map((entry) => (entry.id === item.id ? { ...entry, checked: !entry.checked } : entry)) }
            : { ...data.grocery, checked: item.checked ? without(data.grocery.checked, item.key) : { ...data.grocery.checked, [item.key]: item.count } }
          return { ...data, grocery }
        })
      case 'addGrocery':
        return mine(state, (data) => ({ ...data, grocery: { ...data.grocery, custom: [...data.grocery.custom, { id: action.id, name: action.name, checked: false }] } }))
      case 'removeGrocery':
        return mine(state, (data) => {
          const { item } = action
          const grocery = item.custom
            ? { ...data.grocery, custom: data.grocery.custom.filter((entry) => entry.id !== item.id) }
            : { ...data.grocery, hidden: { ...data.grocery.hidden, [item.key]: item.count } }
          return { ...data, grocery }
        })
      case 'restoreGrocery':
        return mine(state, (data) => ({ ...data, grocery: action.grocery }))
      case 'restoreRemovedGrocery':
        return mine(state, (data) => ({ ...data, grocery: { ...data.grocery, hidden: {} } }))

      case 'addRecipe': {
        if (!user) return state
        const recipe = { ...action.recipe, ownerId: user.id, createdAt: action.createdAt }
        return { ...state, recipes: [recipe, ...state.recipes] }
      }
      case 'updateRecipe': {
        if (!user) return state
        const recipes = state.recipes.map((recipe) => (recipe.id === action.id && recipe.ownerId === user.id ? { ...recipe, ...action.patch } : recipe))
        return { ...state, recipes }
      }
      case 'deleteRecipe': {
        const target = state.recipes.find((recipe) => recipe.id === action.id)
        if (!user || !target || target.ownerId !== user.id) return state
        const userData = Object.fromEntries(
          Object.entries(state.userData).map(([uid, data]) => {
            const plan = Object.fromEntries(Object.entries(data.plan).filter(([, id]) => id !== action.id))
            return [uid, withPlan({ ...data, saved: data.saved.filter((id) => id !== action.id) }, plan, find)]
          })
        )
        return { ...state, userData, recipes: state.recipes.filter((recipe) => recipe.id !== action.id), likes: without(state.likes, action.id), comments: without(state.comments, action.id) }
      }

      case 'addPost':
        if (!user) return state
        return { ...state, posts: [{ ...action.post, ownerId: user.id }, ...state.posts] }
      case 'deletePost': {
        const target = state.posts.find((post) => post.id === action.id)
        if (!user || !target || target.ownerId !== user.id) return state
        return { ...state, posts: state.posts.filter((post) => post.id !== action.id), likes: without(state.likes, action.id), comments: without(state.comments, action.id) }
      }
      case 'toggleLike': {
        if (!user) return state
        const list = state.likes[action.id] || []
        const next = list.includes(user.id) ? list.filter((id) => id !== user.id) : [...list, user.id]
        return { ...state, likes: { ...state.likes, [action.id]: next } }
      }
      case 'addComment':
        if (!user) return state
        return { ...state, comments: { ...state.comments, [action.id]: [...(state.comments[action.id] || []), { ...action.comment, userId: user.id }] } }
      case 'deleteComment':
        if (!user) return state
        return { ...state, comments: { ...state.comments, [action.id]: (state.comments[action.id] || []).filter((comment) => !(comment.id === action.commentId && comment.userId === user.id)) } }
      default:
        return state
    }
  }
}

