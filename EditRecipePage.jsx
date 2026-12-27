// Edit one of your own community recipes. Other people's recipes cannot be edited.

import { categories, getCategory } from '../data/catalog.js'
import { useApp } from '../context/AppContext.jsx'
import RecipeForm from '../components/RecipeForm.jsx'
import LoginPrompt from '../components/LoginPrompt.jsx'

export default function EditRecipePage({ id }) {
  const { user, posts, updatePost, notify } = useApp()

  if (!user) {
    return (
      <section className="section">
        <div className="container narrow">
          <LoginPrompt title="Log in to edit your recipe" text="Only the person who shared a recipe can edit it." />
        </div>
      </section>
    )
  }

  const post = posts.find((item) => item.id === id)
  if (!post || post.ownerId !== user.id) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>You cannot edit this recipe</h1>
          <p>It does not exist, or it was shared by someone else. You can only edit your own recipes.</p>
          <a href="#/profile/recipes" className="button button-primary">Go to my recipes</a>
        </div>
      </section>
    )
  }

  const category = categories.find((item) => item.name === post.category) || categories[0]
  const photo = post.photo || (post.image && post.image.startsWith('data:') ? post.image : null)

  const save = (values) => {
    updatePost(post.id, {
      title: values.title,
      category: getCategory(values.categorySlug).name,
      photo: values.photo,
      image: undefined,
      description: values.description,
      ingredients: values.ingredients,
      instructions: values.instructions,
    })
    notify('Your recipe has been updated')
    window.location.hash = `#/community/recipe/${post.id}`
  }

  return (
    <section className="section section-tight">
      <div className="container narrow">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#/profile/recipes">My recipes</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Edit recipe</span>
        </nav>
        <RecipeForm
          heading="Edit your recipe"
          intro="Change anything and save. Your updated recipe replaces the old version."
          submitLabel="Save changes"
          onSubmit={save}
          onCancel={() => (window.location.hash = '#/profile/recipes')}
          initial={{
            title: post.title,
            category: category.slug,
            description: post.description,
            ingredients: post.ingredients.join('\n'),
            instructions: post.instructions.join('\n'),
            photo,
          }}
        />
      </div>
    </section>
  )
}
