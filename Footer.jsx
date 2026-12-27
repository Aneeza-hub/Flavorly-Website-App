import { categories } from '../data/catalog.js'

export default function Footer({ logo }) {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a href="#/" aria-label="Flavorly home">
            <img src={logo} alt="Flavorly Logo" />
          </a>
          <p>Recipe discovery, sharing and meal planning for people who love to cook and eat well.</p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="footer-title">Explore</h2>
          <ul>
            <li><a href="#/recipes">All recipes</a></li>
            <li><a href="#/planner">Meal planner</a></li>
            <li><a href="#/community">Community</a></li>
            <li><a href="#/blog">Food blog</a></li>
            <li><a href="#/about">About us</a></li>
          </ul>
        </nav>

        <nav aria-label="Recipe categories">
          <h2 className="footer-title">Categories</h2>
          <ul>
            {categories.slice(0, 4).map((category) => (
              <li key={category.slug}>
                <a href={`#/recipes/c/${category.slug}`}>{category.name}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Account">
          <h2 className="footer-title">Account</h2>
          <ul>
            <li><a href="#/login">Log in</a></li>
            <li><a href="#/signup">Join Flavorly</a></li>
            <li><a href="#/profile">My profile</a></li>
            <li><a href="#/saved">Saved recipes</a></li>
          </ul>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Flavorly. All rights reserved.</span>
        <span>A Human-Computer Interaction university project.</span>
      </div>
    </footer>
  )
}
