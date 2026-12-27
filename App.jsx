import { useEffect, useRef } from 'react'
import './App.css'

// Your existing brand logo and hero photo (unchanged)
import logo from './assets/brand/Flavorly website logo.png'
import pastaImage from './assets/recipes/Pasta & Noodles/pasta.jpg'

import { AppProvider } from './context/AppContext.jsx'
import useHashRoute from './hooks/useHashRoute.js'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Toast from './components/Toast.jsx'

import HomePage from './pages/HomePage.jsx'
import RecipesPage from './pages/RecipesPage.jsx'
import RecipeDetailPage from './pages/RecipeDetailPage.jsx'
import PlannerPage from './pages/PlannerPage.jsx'
import CommunityPage from './pages/CommunityPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import PostDetailPage from './pages/PostDetailPage.jsx'
import EditRecipePage from './pages/EditRecipePage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import EditProfilePage from './pages/EditProfilePage.jsx'
import BlogPage from './pages/BlogPage.jsx'
import BlogDetailPage from './pages/BlogDetailPage.jsx'
import BlogWritePage from './pages/BlogWritePage.jsx'
import SavedPage from './pages/SavedPage.jsx'

function Router({ path }) {
  if (path.startsWith('/recipe/')) {
    return <RecipeDetailPage slug={decodeURIComponent(path.replace('/recipe/', ''))} />
  }
  if (path.startsWith('/community/recipe/')) {
    return <PostDetailPage id={decodeURIComponent(path.replace('/community/recipe/', ''))} />
  }
  if (path.startsWith('/community/edit/')) {
    return <EditRecipePage id={decodeURIComponent(path.replace('/community/edit/', ''))} />
  }
  if (path.startsWith('/planner/')) {
    return <PlannerPage planId={decodeURIComponent(path.replace('/planner/', ''))} />
  }
  if (path.startsWith('/u/')) {
    return <ProfilePage key={path} username={decodeURIComponent(path.replace('/u/', ''))} />
  }
  if (path.startsWith('/profile/')) {
    const tab = path.replace('/profile/', '')
    return tab === 'edit' ? <EditProfilePage /> : <ProfilePage tab={tab} />
  }
  if (path.startsWith('/blog/')) {
    const rest = path.replace('/blog/', '')
    if (rest === 'write') return <BlogWritePage key="new" />
    if (rest.startsWith('edit/')) return <BlogWritePage key={rest} id={decodeURIComponent(rest.replace('edit/', ''))} />
    return <BlogDetailPage id={decodeURIComponent(rest)} />
  }
  if (path.startsWith('/recipes/c/')) {
    return <RecipesPage categorySlug={path.replace('/recipes/c/', '')} />
  }
  switch (path) {
    case '/recipes':
      return <RecipesPage />
    case '/planner':
      return <PlannerPage />
    case '/saved':
      return <SavedPage />
    case '/blog':
      return <BlogPage />
    case '/profile':
      return <ProfilePage />
    case '/community':
      return <CommunityPage />
    case '/about':
      return <AboutPage />
    case '/login':
      return <AuthPage key="login" mode="login" />
    case '/signup':
      return <AuthPage key="signup" mode="signup" />
    default:
      return <HomePage heroImage={pastaImage} />
  }
}

function Shell() {
  const path = useHashRoute()
  const mainRef = useRef(null)

  // Move keyboard focus to the new page and update the browser tab title
  useEffect(() => {
    mainRef.current?.focus({ preventScroll: true })
    document.title = 'Flavorly | Recipes and Meal Planning'
  }, [path])

  return (
    <div className="flavorly">
      <a href="#main-content" className="skip-link" onClick={(e) => { e.preventDefault(); mainRef.current?.focus() }}>
        Skip to main content
      </a>
      <Navbar logo={logo} path={path} />
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        <Router path={path} />
      </main>
      <Footer logo={logo} />
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
