import { getRecipe, recipes, categories } from '../data/catalog.js'
import SafeImage from '../components/SafeImage.jsx'

const pillars = [
  {
    number: '01',
    title: 'Discover',
    text: 'Browse a growing collection of recipes, from Pakistani classics to quick weeknight dinners. Every recipe has clear quantities, numbered steps and practical cooking tips.',
    link: '#/recipes',
    action: 'Explore recipes',
    image: 'chicken-karahi',
  },
  {
    number: '02',
    title: 'Plan',
    text: 'Turn inspiration into a routine. Build a weekly menu from Monday to Sunday and always know what you are cooking, without the daily "what should we eat?" question.',
    link: '#/planner',
    action: 'Open the planner',
    image: 'grilled-chicken-bowl',
  },
  {
    number: '03',
    title: 'Share',
    text: 'Great food is better together. Share the recipes your family has loved for years and discover what other home cooks are making in their kitchens.',
    link: '#/community',
    action: 'Join the community',
    image: 'tiramisu',
  },
]

export default function AboutPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <p className="label">About us</p>
          <h1>Bringing food lovers together</h1>
          <p className="page-lead">
            Flavorly is a recipe sharing and meal planning platform built around one simple belief:
            cooking is more joyful when it is shared.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container about-intro">
          <p>
            Whether you are cooking for one, feeding a busy family or preparing a table for guests,
            Flavorly helps you find something worth making. We bring together recipe discovery,
            weekly meal planning and a community of home cooks, so that deciding what to eat becomes
            the most enjoyable part of the day.
          </p>
          <ul className="about-stats">
            <li><strong>{recipes.length}</strong><span>tested recipes</span></li>
            <li><strong>{categories.length}</strong><span>collections</span></li>
            <li><strong>21</strong><span>meals to plan each week</span></li>
          </ul>
        </div>
      </section>

      {pillars.map((pillar, index) => {
        const recipe = getRecipe(pillar.image)
        return (
          <section className={`pillar ${index % 2 ? 'pillar-reverse' : ''}`} key={pillar.title}>
            <div className="container pillar-grid">
              <div className="pillar-photo">
                <SafeImage src={recipe && recipe.image} alt={recipe ? recipe.name : pillar.title} />
              </div>
              <div className="pillar-copy">
                <span className="pillar-number">{pillar.number}</span>
                <h2>{pillar.title}</h2>
                <p>{pillar.text}</p>
                <a href={pillar.link} className="text-link text-link-large">
                  {pillar.action} <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </section>
        )
      })}

      <section className="promo promo-center">
        <div className="container">
          <h2>Ready to find your flavour?</h2>
          <p>Create a free account to save recipes, plan your week and share your own dishes.</p>
          <a href="#/signup" className="button button-light button-large">Join Flavorly</a>
        </div>
      </section>
    </>
  )
}
