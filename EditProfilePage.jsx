// Edit your profile: picture, name, username, bio, interests and favourite cuisines.

import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import PhotoUpload from '../components/PhotoUpload.jsx'
import LoginPrompt from '../components/LoginPrompt.jsx'

const interestOptions = ['Baking', 'Grilling', 'Meal prep', 'Healthy eating', 'Quick dinners', 'Desserts', 'Street food', 'Vegetarian']
const cuisineOptions = ['Pakistani', 'Indian', 'Italian', 'Chinese', 'Mexican', 'Middle Eastern', 'American', 'Thai', 'Japanese', 'Mediterranean']
const BIO_MAX = 200

function ChipPicker({ legend, options, selected, onToggle }) {
  return (
    <fieldset className="chip-picker">
      <legend>{legend} <em>(optional)</em></legend>
      <div>
        {options.map((option) => {
          const on = selected.includes(option)
          return (
            <button
              key={option}
              type="button"
              className={`chip-toggle ${on ? 'is-on' : ''}`}
              aria-pressed={on}
              onClick={() => onToggle(option)}
            >
              {option}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export default function EditProfilePage() {
  const { user, updateProfile, notify } = useApp()
  const [form, setForm] = useState(() =>
    user
      ? {
          name: user.name,
          username: user.username,
          bio: user.bio || '',
          avatar: user.avatar || null,
          interests: user.interests || [],
          cuisines: user.cuisines || [],
        }
      : null
  )
  const [errors, setErrors] = useState({})

  if (!user) {
    return (
      <section className="section">
        <div className="container narrow">
          <LoginPrompt title="Log in to edit your profile" text="You need an account to have a profile." />
        </div>
      </section>
    )
  }

  const toggle = (field, option) =>
    setForm({
      ...form,
      [field]: form[field].includes(option) ? form[field].filter((item) => item !== option) : [...form[field], option],
    })

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    if (form.name.trim().length < 2) found.name = 'Please enter your name (at least 2 characters).'
    if (form.bio.length > BIO_MAX) found.bio = `Keep your bio under ${BIO_MAX} characters.`
    const username = form.username.trim().toLowerCase()
    if (Object.keys(found).length) {
      setErrors(found)
      document.getElementById(`profile-${Object.keys(found)[0]}`)?.focus()
      return
    }
    const result = updateProfile({
      name: form.name.trim(),
      username,
      bio: form.bio.trim(),
      avatar: form.avatar,
      interests: form.interests,
      cuisines: form.cuisines,
    })
    if (!result.ok) {
      setErrors({ [result.field || 'username']: result.error })
      document.getElementById(`profile-${result.field || 'username'}`)?.focus()
      return
    }
    notify('Your profile has been updated')
    window.location.hash = '#/profile'
  }

  const input = (field) => ({
    id: `profile-${field}`,
    className: `field-input ${errors[field] ? 'has-error' : ''}`,
    value: form[field],
    onChange: (event) => {
      setForm({ ...form, [field]: event.target.value })
      if (errors[field]) setErrors({ ...errors, [field]: '' })
    },
    'aria-invalid': errors[field] ? 'true' : 'false',
    'aria-describedby': errors[field] ? `profile-error-${field}` : undefined,
  })

  const error = (field) =>
    errors[field] ? (
      <p className="field-error" id={`profile-error-${field}`} role="alert">{errors[field]}</p>
    ) : null

  return (
    <section className="section section-tight">
      <div className="container narrow">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#/profile">My profile</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Edit profile</span>
        </nav>

        <form className="share-form" onSubmit={submit} noValidate aria-labelledby="edit-profile-title">
          <h2 id="edit-profile-title">Edit your profile</h2>
          <p className="hint">Your name, username and picture are shown on your recipes and blogs.</p>

          <PhotoUpload
            label="Profile picture"
            title="Add a profile picture"
            hint="No picture? Your initials will be shown."
            maxSide={400}
            round
            value={form.avatar}
            onChange={(avatar) => setForm({ ...form, avatar })}
          />

          <div className="field">
            <label htmlFor="profile-name">Full name</label>
            <input type="text" autoComplete="name" {...input('name')} />
            {error('name')}
          </div>

          <div className="field">
            <label htmlFor="profile-username">Username</label>
            <input type="text" autoComplete="username" {...input('username')} />
            {errors.username ? error('username') : <p className="hint">Your public page will be #/u/{form.username || 'username'}. Lowercase letters, numbers, dots and underscores.</p>}
          </div>

          <div className="field">
            <label htmlFor="profile-bio">Bio <em className="label-note">(optional)</em></label>
            <textarea rows="3" placeholder="Tell other cooks a little about yourself" {...input('bio')} />
            <p className="hint">{form.bio.length} / {BIO_MAX} characters</p>
            {error('bio')}
          </div>

          <ChipPicker legend="Cooking interests" options={interestOptions} selected={form.interests} onToggle={(o) => toggle('interests', o)} />
          <ChipPicker legend="Favourite cuisines" options={cuisineOptions} selected={form.cuisines} onToggle={(o) => toggle('cuisines', o)} />

          <button type="submit" className="button button-primary button-large button-block">Save profile</button>
          <button type="button" className="text-button form-cancel" onClick={() => (window.location.hash = '#/profile')}>
            Cancel
          </button>
        </form>
      </div>
    </section>
  )
}
