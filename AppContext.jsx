// Shared state for the whole website.
//
// DEMO NOTE: everything here is stored in this browser (localStorage). Accounts have no real
// password check and content is not shared between devices or people. A real backend
// (database + authentication + file storage) is needed for that.
//
// Ownership: every recipe, blog and meal plan stores an `ownerId`. The edit/delete
// functions below refuse to change content that does not belong to the logged-in user.

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { seedUsers } from '../data/community.js'
import { makeId } from '../utils/format.js'

const AppContext = createContext(null)

const usernameFrom = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'cook'

export const USERNAME_PATTERN = /^[a-z0-9._]{3,24}$/

export function AppProvider({ children }) {
  // Saved recipes are kept per account: { [userId]: [recipeSlug, ...] }
  const [savedByUser, setSavedByUser] = useLocalStorage('flavorly.savedByUser', {})
  const [guestPlan, setGuestPlan] = useLocalStorage('flavorly.plan', {})
  const [allPlans, setAllPlans] = useLocalStorage('flavorly.plans', [])
  const [posts, setPosts] = useLocalStorage('flavorly.posts', [])
  const [blogs, setBlogs] = useLocalStorage('flavorly.blogs', [])
  const [users, setUsers] = useLocalStorage('flavorly.users', [])
  const [sessionId, setSessionId] = useLocalStorage('flavorly.session', null)
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const user = users.find((item) => item.id === sessionId) || null
  const owns = useCallback((item) => !!user && !!item && item.ownerId === user.id, [user])

  const notify = useCallback((message) => {
    setToast({ message, id: Date.now() })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  /* ---------- saved recipes (per account) ---------- */
  // Newest first. Guests have no saved list, so saving asks them to log in.
  const saved = user ? savedByUser[user.id] || [] : []

  const toggleSave = useCallback(
    (slug, name) => {
      if (!user) {
        notify('Log in or join Flavorly to save recipes')
        return
      }
      const already = (savedByUser[user.id] || []).includes(slug)
      setSavedByUser((current) => {
        const list = current[user.id] || []
        return {
          ...current,
          [user.id]: list.includes(slug) ? list.filter((item) => item !== slug) : [slug, ...list],
        }
      })
      notify(already ? `Removed ${name} from saved recipes` : `Saved ${name}`)
    },
    [user, savedByUser, setSavedByUser, notify]
  )

  /* ---------- accounts ---------- */
  const claimOldPosts = (id) =>
    setPosts((current) => current.map((post) => (post.mine && !post.ownerId ? { ...post, ownerId: id } : post)))

  const signup = ({ name, email }) => {
    const mail = email.trim().toLowerCase()
    if (users.some((item) => item.email === mail)) {
      return { ok: false, error: 'An account with this email already exists in this browser. Try logging in.' }
    }
    const taken = new Set([...users, ...seedUsers].map((item) => item.username))
    const base = usernameFrom(name)
    let username = base
    let count = 1
    while (taken.has(username)) username = `${base}${++count}`
    const created = {
      id: makeId('user'),
      name: name.trim(),
      username,
      email: mail,
      bio: '',
      avatar: null,
      interests: [],
      cuisines: [],
      joinedAt: new Date().toISOString(),
    }
    setUsers((current) => [...current, created])
    setSessionId(created.id)
    claimOldPosts(created.id)
    return { ok: true, user: created }
  }

  const login = ({ email }) => {
    const found = users.find((item) => item.email === email.trim().toLowerCase())
    if (!found) return { ok: false, error: 'No account with this email exists in this browser. Join Flavorly first.' }
    setSessionId(found.id)
    claimOldPosts(found.id)
    return { ok: true, user: found }
  }

  const logout = () => {
    setSessionId(null)
    notify('You have been logged out')
  }

  const updateProfile = (patch) => {
    if (!user) return { ok: false, error: 'Please log in first.' }
    if (patch.username !== undefined) {
      if (!USERNAME_PATTERN.test(patch.username)) {
        return { ok: false, field: 'username', error: 'Use 3 to 24 lowercase letters, numbers, dots or underscores.' }
      }
      const taken = [...users, ...seedUsers].some((item) => item.username === patch.username && item.id !== user.id)
      if (taken) return { ok: false, field: 'username', error: 'That username is already taken. Try another.' }
    }
    setUsers((current) => current.map((item) => (item.id === user.id ? { ...item, ...patch } : item)))
    return { ok: true }
  }

  const allUsers = useMemo(() => [...seedUsers, ...users], [users])
  const getUserById = useCallback((id) => allUsers.find((item) => item.id === id) || null, [allUsers])
  const getUserByUsername = useCallback(
    (name) => allUsers.find((item) => item.username === name) || null,
    [allUsers]
  )
  // Latest name/photo of the owner, or the saved author name for old posts
  const getAuthor = useCallback(
    (ownerId, fallbackName = 'Flavorly cook') =>
      getUserById(ownerId) || { name: fallbackName, username: null, avatar: null },
    [getUserById]
  )

  /* ---------- recipes shared in the community ---------- */
  const addPost = (post) => {
    if (!user) return false
    setPosts((current) => [{ ...post, ownerId: user.id, author: user.name, createdAt: new Date().toISOString() }, ...current])
    return true
  }
  const updatePost = (id, patch) => {
    if (!user) return false
    setPosts((current) => current.map((post) => (post.id === id && post.ownerId === user.id ? { ...post, ...patch } : post)))
    return true
  }
  const removePost = (id) => {
    if (!user) return false
    setPosts((current) => current.filter((post) => !(post.id === id && post.ownerId === user.id)))
    return true
  }

  /* ---------- blogs ---------- */
  const addBlog = (blog) => {
    if (!user) return null
    const id = makeId('blog')
    const now = new Date().toISOString()
    setBlogs((current) => [
      { ...blog, id, ownerId: user.id, createdAt: now, publishedAt: blog.published ? now : null },
      ...current,
    ])
    return id
  }
  const updateBlog = (id, patch) => {
    if (!user) return false
    setBlogs((current) =>
      current.map((blog) => {
        if (blog.id !== id || blog.ownerId !== user.id) return blog
        const publishedAt = patch.published && !blog.publishedAt ? new Date().toISOString() : blog.publishedAt
        return { ...blog, ...patch, publishedAt }
      })
    )
    return true
  }
  const removeBlog = (id) => {
    if (!user) return false
    setBlogs((current) => current.filter((blog) => !(blog.id === id && blog.ownerId === user.id)))
    return true
  }

  /* ---------- meal plans ---------- */
  // Logged-in users have named plans tied to their account.
  // Guests keep one plan in this browser (the original planner behaviour).
  const plans = useMemo(
    () =>
      user
        ? allPlans.filter((plan) => plan.ownerId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        : [],
    [allPlans, user]
  )

  const createPlan = (name, entries = {}) => {
    if (!user) return null
    const id = makeId('plan')
    const now = new Date().toISOString()
    setAllPlans((current) => [...current, { id, ownerId: user.id, name, entries, createdAt: now, updatedAt: now }])
    return id
  }
  const changePlan = (id, change) => {
    if (!user) return
    setAllPlans((current) =>
      current.map((plan) =>
        plan.id === id && plan.ownerId === user.id
          ? { ...plan, ...change(plan), updatedAt: new Date().toISOString() }
          : plan
      )
    )
  }
  const setPlanMeal = (id, day, meal, slug) =>
    changePlan(id, (plan) => ({ entries: { ...plan.entries, [`${day}|${meal}`]: slug } }))
  const removePlanMeal = (id, day, meal) =>
    changePlan(id, (plan) => {
      const entries = { ...plan.entries }
      delete entries[`${day}|${meal}`]
      return { entries }
    })
  const clearPlanEntries = (id) => changePlan(id, () => ({ entries: {} }))
  const renamePlan = (id, name) => changePlan(id, () => ({ name }))
  const deletePlan = (id) => {
    if (!user) return
    setAllPlans((current) => current.filter((plan) => !(plan.id === id && plan.ownerId === user.id)))
  }

  // Guest plan (not logged in)
  const setMeal = (day, meal, slug) => setGuestPlan((current) => ({ ...current, [`${day}|${meal}`]: slug }))
  const removeMeal = (day, meal) =>
    setGuestPlan((current) => {
      const next = { ...current }
      delete next[`${day}|${meal}`]
      return next
    })
  const clearPlan = () => setGuestPlan({})

  // Used by "Add to meal planner" on recipe pages. Returns the name of the plan that was used.
  const addToActivePlan = (day, meal, slug) => {
    if (!user) {
      setMeal(day, meal, slug)
      return 'your plan'
    }
    if (plans[0]) {
      setPlanMeal(plans[0].id, day, meal, slug)
      return plans[0].name
    }
    createPlan('My weekly plan', { ...guestPlan, [`${day}|${meal}`]: slug })
    return 'My weekly plan'
  }

  const value = {
    saved,
    isSaved: (slug) => saved.includes(slug),
    toggleSave,
    user,
    owns,
    signup,
    login,
    logout,
    updateProfile,
    allUsers,
    getUserById,
    getUserByUsername,
    getAuthor,
    posts,
    addPost,
    updatePost,
    removePost,
    blogs,
    addBlog,
    updateBlog,
    removeBlog,
    plans,
    guestPlan,
    createPlan,
    setPlanMeal,
    removePlanMeal,
    clearPlanEntries,
    renamePlan,
    deletePlan,
    setMeal,
    removeMeal,
    clearPlan,
    addToActivePlan,
    toast,
    notify,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside <AppProvider>')
  return context
}
