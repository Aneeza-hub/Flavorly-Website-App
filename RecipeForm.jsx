// The "Share your recipe" form. Used for sharing a new recipe (Community page)
// and for editing one of your own recipes.

import { useState } from 'react'
import { categories } from '../data/catalog.js'
import PhotoUpload from './PhotoUpload.jsx'
import { splitLines } from '../utils/format.js'

export const emptyRecipeForm = () => ({
  title: '',
  category: categories[0].slug,
  description: '',
  ingredients: '',
  instructions: '',
  photo: null,
})

// Returns an error message for one field, or '' when the field is fine.
function validate(field, values) {
  const value = (values[field] || '').trim()
  switch (field) {
    case 'title':
      return value.length < 3 ? 'Give your recipe a title of at least 3 characters.' : ''
    case 'description':
      return value.length < 20
        ? `Write a short description of at least 20 characters (${value.length} so far).`
        : ''
    case 'ingredients':
      return splitLines(values.ingredients).length < 2 ? 'List at least 2 ingredients, one per line.' : ''
    case 'instructions':
      return splitLines(values.instructions).length < 2 ? 'Write at least 2 steps, one per line.' : ''
    default:
      return ''
  }
}

const fields = ['title', 'description', 'ingredients', 'instructions']

export default function RecipeForm({
  initial,
  onSubmit,
  heading = 'Share your recipe',
  intro = 'All fields are required except the photo. Your recipe appears in the community list straight away.',
  submitLabel = 'Share recipe',
  resetOnSubmit = false,
  onCancel,
}) {
  const [form, setForm] = useState(initial || emptyRecipeForm())
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const update = (field, value) => {
    const next = { ...form, [field]: value }
    setForm(next)
    if (touched[field]) setErrors({ ...errors, [field]: validate(field, next) })
  }

  const blur = (field) => {
    setTouched({ ...touched, [field]: true })
    setErrors({ ...errors, [field]: validate(field, form) })
  }

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    fields.forEach((field) => {
      found[field] = validate(field, form)
    })
    setErrors(found)
    setTouched(Object.fromEntries(fields.map((field) => [field, true])))

    const firstBad = fields.find((field) => found[field])
    if (firstBad) {
      document.getElementById(`field-${firstBad}`)?.focus()
      return
    }

    onSubmit({
      title: form.title.trim(),
      categorySlug: form.category,
      description: form.description.trim(),
      ingredients: splitLines(form.ingredients),
      instructions: splitLines(form.instructions),
      photo: form.photo,
    })

    if (resetOnSubmit) {
      setForm(emptyRecipeForm())
      setErrors({})
      setTouched({})
    }
  }

  const fieldProps = (field) => ({
    id: `field-${field}`,
    className: `field-input ${errors[field] ? 'has-error' : ''}`,
    value: form[field],
    onChange: (event) => update(field, event.target.value),
    onBlur: () => blur(field),
    'aria-invalid': errors[field] ? 'true' : 'false',
    'aria-describedby': errors[field] ? `error-${field}` : undefined,
  })

  const error = (field) =>
    errors[field] ? (
      <p className="field-error" id={`error-${field}`} role="alert">
        {errors[field]}
      </p>
    ) : null

  return (
    <form className="share-form" onSubmit={submit} noValidate aria-labelledby="share-title">
      <h2 id="share-title">{heading}</h2>
      <p className="hint">{intro}</p>

      <div className="field">
        <label htmlFor="field-title">Recipe title</label>
        <input type="text" placeholder="e.g. Grandma's lemon cake" {...fieldProps('title')} />
        {error('title')}
      </div>

      <div className="field">
        <label htmlFor="field-category">Category</label>
        <select
          id="field-category"
          className="field-input"
          value={form.category}
          onChange={(event) => update('category', event.target.value)}
        >
          {categories.map((item) => (
            <option key={item.slug} value={item.slug}>{item.name}</option>
          ))}
        </select>
      </div>

      <PhotoUpload value={form.photo} onChange={(photo) => setForm({ ...form, photo })} />

      <div className="field">
        <label htmlFor="field-description">Description</label>
        <textarea rows="3" placeholder="What makes this recipe special?" {...fieldProps('description')} />
        {error('description')}
      </div>

      <div className="field">
        <label htmlFor="field-ingredients">Ingredients</label>
        <textarea rows="5" placeholder={'One per line, for example:\n2 cups flour\n3 eggs'} {...fieldProps('ingredients')} />
        {error('ingredients')}
      </div>

      <div className="field">
        <label htmlFor="field-instructions">Instructions</label>
        <textarea rows="5" placeholder={'One step per line, for example:\nPreheat the oven to 180°C.\nMix the dry ingredients.'} {...fieldProps('instructions')} />
        {error('instructions')}
      </div>

      <button type="submit" className="button button-primary button-large button-block">
        {submitLabel}
      </button>
      {onCancel && (
        <button type="button" className="text-button form-cancel" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  )
}
