// Dedicated Saved Recipes page (#/saved).

import SavedRecipes from '../components/SavedRecipes.jsx'

export default function SavedPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <p className="label">Your collection</p>
          <h1>Saved recipes</h1>
          <p className="page-lead">Everything you have bookmarked, ready for your next cook.</p>
        </div>
      </section>
      <section className="section section-tight">
        <div className="container">
          <SavedRecipes />
        </div>
      </section>
    </>
  )
}
