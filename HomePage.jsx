import { categories, featuredSlugs, getPostImage, getRecipe, recipes } from '../data/catalog.js'
import { seedPosts } from '../data/community.js'
import { useApp } from '../context/AppContext.jsx'
import RecipeCard from '../components/RecipeCard.jsx'
import SafeImage from '../components/SafeImage.jsx'
import Avatar from '../components/Avatar.jsx'

export default function HomePage({ heroImage }) {
  const { posts, getAuthor } = useApp()
  const featured = featuredSlugs.map(getRecipe).filter(Boolean)
  const communityPreview = [...posts, ...seedPosts].slice(0, 3)
  const plannerImages = ['french-toast', 'chicken-wrap', 'chicken-karahi']
    .map(getRecipe)
    .filter(Boolean)

  // Hero background: three columns of existing recipe photos (the pasta photo stays the hero star)
  const heroColumns = [
    ['chicken-tikka', 'french-toast', 'chocolate-lava-cake'],
    ['chicken-biryani', 'tiramisu', 'vegetable-stir-fry'],
    ['grilled-chicken-bowl', 'blueberry-pancakes', 'chicken-karahi'],
  ].map((column) => column.map(getRecipe).filter(Boolean))
  const spotlight = getRecipe('chicken-biryani')

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          {heroColumns.map((column, index) => (
            <div className={`hero-col hero-col-${index + 1}`} key={index}>
              {column.map((recipe) => (
                <SafeImage key={recipe.slug} src={recipe.image} alt="" loading="eager" />
              ))}
            </div>
          ))}
        </div>
        <div className="hero-veil" aria-hidden="true" />

        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">The joy of cooking, reimagined</p>
            <h1>
              A world of
              <br />
              flavour, made
              <br />
              <em>for sharing.</em>
            </h1>
            <p className="hero-text">
              Find recipes that inspire you, discover new favourites and bring a little more
              creativity to your everyday cooking.
            </p>
            <div className="hero-actions">
              <a href="#/recipes" className="button button-primary button-large">
                Explore Recipes
              </a>
              <a href="#/about" className="button button-outline button-large">
                Discover More
              </a>
            </div>
            <ul className="hero-meta" aria-label="Flavorly at a glance">
              <li><strong>{recipes.length}</strong> recipes</li>
              <li><strong>{categories.length}</strong> collections</li>
              <li><strong>21</strong> meals to plan a week</li>
            </ul>
          </div>

          <figure className="hero-photo">
            <div className="hero-photo-frame">
              <img src={heroImage} alt="A bowl of freshly cooked pasta" />
            </div>
            <figcaption>
              <span className="caption-category">Pasta &amp; Noodles</span>
              <a href="#/recipes/c/pasta-noodles" className="caption-title">
                Tonight&apos;s inspiration <span aria-hidden="true">→</span>
              </a>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* BRAND STRIP */}
      <section className="strip" aria-label="Flavorly in four words">
        <div className="container strip-inner">
          <span>Plan</span>
          <span>Cook</span>
          <span>Share</span>
          <span>Enjoy</span>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <p className="label">Find your next favourite</p>
            <h2>Explore our kitchen</h2>
            <p>
              From comforting classics to exciting new ideas, discover recipes for every craving
              and occasion.
            </p>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <a key={category.slug} href={`#/recipes/c/${category.slug}`} className="category-card">
                <div className="category-card-media">
                  <SafeImage src={category.image} alt={category.name} />
                </div>
                <div className="category-card-body">
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <span className="text-link">
                    {category.count} recipes <span aria-hidden="true">→</span>
                  </span>
                </div>
              </a>
            ))}
            <a href="#/recipes" className="category-card category-card-all">
              <div className="category-card-all-inner">
                <span className="category-all-number">{recipes.length}</span>
                <h3>All recipes</h3>
                <p>Browse the complete collection in one place.</p>
                <span className="text-link">
                  View everything <span aria-hidden="true">→</span>
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* RECIPE SPOTLIGHT */}
      {spotlight && (
        <section className="spotlight">
          <div className="container spotlight-grid">
            <a href={`#/recipe/${spotlight.slug}`} className="spotlight-photo" aria-label={`Open ${spotlight.name}`}>
              <SafeImage src={spotlight.image} alt={spotlight.name} />
            </a>
            <div className="spotlight-copy">
              <p className="label">Recipe of the week</p>
              <h2>{spotlight.name}</h2>
              <p className="spotlight-desc">{spotlight.desc}</p>
              <dl className="spotlight-facts">
                <div><dt>Total time</dt><dd>{Math.floor(spotlight.totalTime / 60)} hr {spotlight.totalTime % 60} min</dd></div>
                <div><dt>Serves</dt><dd>{spotlight.servings}</dd></div>
                <div><dt>Level</dt><dd>{spotlight.level}</dd></div>
              </dl>
              <a href={`#/recipe/${spotlight.slug}`} className="button button-primary button-large">
                View the recipe
              </a>
            </div>
          </div>
        </section>
      )}

      {/* FEATURED RECIPES */}
      <section className="section section-white">
        <div className="container">
          <div className="section-heading section-heading-row">
            <div>
              <p className="label">Cook something good</p>
              <h2>Recipes to inspire you</h2>
            </div>
            <a href="#/recipes" className="button button-outline">
              View all recipes
            </a>
          </div>
          <div className="recipe-grid">
            {featured.map((recipe) => (
              <RecipeCard key={recipe.slug} recipe={recipe} />
            ))}
          </div>
        </div>
      </section>

      {/* MEAL PLANNER PROMO */}
      <section className="promo">
        <div className="container promo-grid">
          <div className="promo-copy">
            <p className="label label-light">Meal planner</p>
            <h2>Plan your week, one delicious meal at a time.</h2>
            <p>
              Choose breakfast, lunch and dinner for every day from Monday to Sunday. Your plan is
              saved automatically, so you always know what is on the menu.
            </p>
            <a href="#/planner" className="button button-light button-large">
              Start planning
            </a>
          </div>
          <div className="promo-photos" aria-hidden="true">
            {plannerImages.map((recipe) => (
              <SafeImage key={recipe.slug} src={recipe.image} alt="" />
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY PREVIEW */}
      <section className="section">
        <div className="container">
          <div className="section-heading section-heading-row">
            <div>
              <p className="label">From our community</p>
              <h2>Recipes shared by home cooks</h2>
            </div>
            <a href="#/community" className="button button-outline">
              Visit the community
            </a>
          </div>
          <div className="preview-grid">
            {communityPreview.map((post) => {
              const author = getAuthor(post.ownerId, post.author)
              return (
                <a key={post.id} href={`#/community/recipe/${post.id}`} className="preview-card">
                  <div className="preview-media">
                    <SafeImage src={getPostImage(post)} alt={post.title} />
                  </div>
                  <div className="preview-body">
                    <h3>{post.title}</h3>
                    <p className="author-line">
                      <Avatar person={author} />
                      by {author.name}
                    </p>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="welcome">
        <div className="container welcome-grid">
          <p className="label">Welcome to Flavorly</p>
          <div>
            <h2>
              More than recipes.
              <br />
              <em>A place to find your flavour.</em>
            </h2>
            <p>
              From everyday favourites to exciting new discoveries, Flavorly brings food lovers
              together through the recipes they love and the moments they create.
            </p>
            <a href="#/about" className="text-link text-link-large">
              Learn about Flavorly <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
