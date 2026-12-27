import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { createReducer, currentUser, initialState, userDataOf, usernameFrom } from './reducer.js'
import { loadData, saveData } from '../storage/storage.js'
import { hashPassword, makeSalt } from '../storage/password.js'
import { communityRecipes, findBuiltIn, hydrateRecipe, recipes as siteRecipes, seedUsers } from '../data/catalog.js'
import { makeId } from '../utils/format.js'
import { USERNAME_PATTERN } from '../utils/validate.js'

const AppContext = createContext(null)
const reducer = createReducer(findBuiltIn)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState(null)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    loadData()
      .then((data) => data && dispatch({ type: 'hydrate', state: data }))
      .catch(() => setStorageError('Saved data could not be read. Changes may not be kept.'))
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    if (ready) saveData(state).catch(() => setStorageError('Your last change could not be saved on this phone.'))
  }, [state, ready])

  const user = currentUser(state)
  const data = userDataOf(state)

  const shared = useMemo(() => state.recipes.map(hydrateRecipe), [state.recipes])
  const getRecipe = useCallback((id) => findBuiltIn(id) || shared.find((recipe) => recipe.id === id), [shared])
  const allRecipes = useMemo(() => [...siteRecipes, ...shared], [shared])
  const community = useMemo(() => [...shared, ...communityRecipes], [shared])
  const getAuthor = useCallback(
    (id) => state.users.find((item) => item.id === id) || seedUsers.find((item) => item.id === id) || { name: 'Flavorly cook' },
    [state.users]
  )

  const signup = useCallback(async ({ name, email, password }) => {
    const mail = email.trim().toLowerCase()
    const current = stateRef.current
    const duplicate = { ok: false, error: 'An account with this email already exists on this phone. Try logging in.' }
    if (current.users.some((item) => item.email === mail)) return duplicate
    const salt = makeSalt()
    const passwordHash = await hashPassword(password, salt)
    const taken = new Set([...current.users, ...seedUsers].map((item) => item.username))
    const created = { id: makeId('user'), name: name.trim(), username: usernameFrom(name, taken), email: mail, salt, passwordHash, bio: '', avatar: null, interests: [], cuisines: [], joinedAt: new Date().toISOString() }
    dispatch({ type: 'signup', user: created })
    return { ok: true, user: created }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const found = stateRef.current.users.find((item) => item.email === email.trim().toLowerCase())
    const wrong = { ok: false, error: 'Email or password is incorrect. New here? Create an account first.' }
    if (!found) return wrong
    if ((await hashPassword(password, found.salt)) !== found.passwordHash) return wrong
    dispatch({ type: 'login', id: found.id })
    return { ok: true, user: found }
  }, [])

  const updateProfile = useCallback((patch) => {
    const current = stateRef.current
    if (!USERNAME_PATTERN.test(patch.username)) return { ok: false, error: 'Use 3 to 24 lowercase letters, numbers, dots or underscores.' }
    if ([...current.users, ...seedUsers].some((item) => item.username === patch.username && item.id !== current.sessionId)) {
      return { ok: false, error: 'That username is already taken. Try another.' }
    }
    dispatch({ type: 'updateProfile', patch })
    return { ok: true }
  }, [])

  const value = {
    ready, storageError, state, dispatch, user, data,
    saved: data.saved,
    plan: data.plan,
    isSaved: (id) => data.saved.includes(id),
    getRecipe, getAuthor, allRecipes, community, signup, login, updateProfile,
  }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside <AppProvider>')
  return context
}
