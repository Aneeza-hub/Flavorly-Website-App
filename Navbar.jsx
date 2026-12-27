// Sticky top navigation. The logo is passed in from App.jsx and shown unchanged.

import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import Avatar from './Avatar.jsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/recipes', label: 'Explore Recipes' },
  { to: '/planner', label: 'Meal Planner' },
  { to: '/community', label: 'Community' },
  { to: '/blog', label: 'Food Blog' },
  { to: '/about', label: 'About Us' },
]

export default function Navbar({ logo, path }) {
  const { user, logout, saved } = useApp()
  const [open, setOpen] = useState(false)

  // Close the mobile menu whenever the page changes
  useEffect(() => setOpen(false), [path])

  const isActive = (to) => {
    if (to === '/') return path === '/'
    if (to === '/recipes') return path.startsWith('/recipes') || path.startsWith('/recipe/')
    return path.startsWith(to)
  }

  // "Saved" sits right after "Meal Planner" for logged-in users
  const visibleLinks = user
    ? [...links.slice(0, 3), { to: '/saved', label: 'Saved', count: saved.length }, ...links.slice(3)]
    : links

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a href="#/" className="brand" aria-label="Flavorly home">
          <img src={logo} alt="Flavorly Logo" />
        </a>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen(!open)}
        >
          <span className="menu-toggle-bars" aria-hidden="true" />
          <span className="menu-toggle-text">{open ? 'Close' : 'Menu'}</span>
        </button>

        <nav
          id="main-navigation"
          className={`nav-panel ${open ? 'open' : ''}`}
          aria-label="Main navigation"
        >
          <ul className="nav-links">
            {visibleLinks.map((link) => (
              <li key={link.to}>
                <a
                  href={`#${link.to}`}
                  className={isActive(link.to) ? 'active' : ''}
                  aria-current={isActive(link.to) ? 'page' : undefined}
                >
                  {link.label}
                  {link.count > 0 && (
                    <>
                      {' '}
                      <span className="nav-count" aria-label={`${link.count} saved recipes`}>{link.count}</span>
                    </>
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            {user ? (
              <>
                <a
                  href="#/profile"
                  className={`nav-profile ${path.startsWith('/profile') ? 'active' : ''}`}
                  aria-label="My profile"
                >
                  <Avatar person={user} size="sm" />
                  <span>{user.name.split(' ')[0]}</span>
                </a>
                <button type="button" className="text-button" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <a href="#/login" className={`nav-login ${path === '/login' ? 'active' : ''}`}>
                  Log in
                </a>
                <a href="#/signup" className="button button-primary">
                  Join Flavorly
                </a>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
