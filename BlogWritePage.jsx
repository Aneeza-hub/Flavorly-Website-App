// Write a new blog, or edit one of your own. Includes a live preview, draft saving and publishing.

import { useState } from 'react'
import { getBlogImage } from '../data/catalog.js'
import { blogCategories } from '../data/blogs.js'
import { useApp } from '../context/AppContext.jsx'
import BlogArticle from '../components/BlogArticle.jsx'
import PhotoUpload from '../components/PhotoUpload.jsx'
import LoginPrompt from '../components/LoginPrompt.jsx'

const emptyBlog = { title: '', category: blogCategories[0], description: '', content: '', cover: null }

// Rules: a draft only needs a title. Publishing needs everything except the cover image.
function validate(field, values, publishing) {
  const value = values[field].trim()
  switch (field) {
    case 'title':
      return value.length < 3 ? 'Give your blog a title of at least 3 characters.' : ''
    case 'description':
      if (!publishing) return ''
      return value.length < 20 || value.length > 200
        ? `Write a short summary of 20 to 200 characters (${value.length} so far).`
        : ''
    case 'content':
      if (!publishing) return ''
      return value.length < 150 ? `Write at least 150 characters of content (${value.length} so far).` : ''
    default:
      return ''
  }
}

export default function BlogWritePage({ id }) {
  const { user, blogs, addBlog, updateBlog, getAuthor, notify } = useApp()
  const existing = id ? blogs.find((blog) => blog.id === id) : null

  const [form, setForm] = useState(() =>
    existing
      ? {
          title: existing.title,
          category: existing.category,
          description: existing.description,
          content: existing.content,
          cover: existing.cover || null,
        }
      : emptyBlog
  )
  const [errors, setErrors] = useState({})
  const [previewing, setPreviewing] = useState(false)

  if (!user) {
    return (
      <section className="section">
        <div className="container narrow">
          <LoginPrompt
            title="Log in to write a blog"
            text="Blogs are linked to your account, so only you can edit or delete them."
          />
        </div>
      </section>
    )
  }

  if (id && (!existing || existing.ownerId !== user.id)) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>You cannot edit this blog</h1>
          <p>It does not exist, or it belongs to another author. You can only edit your own blogs.</p>
          <a href="#/profile/blogs" className="button button-primary">Go to my blogs</a>
        </div>
      </section>
    )
  }

  const fields = ['title', 'description', 'content']

  const update = (field, value) => {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }

  const save = (publish) => {
    const found = {}
    fields.forEach((field) => {
      found[field] = validate(field, form, publish)
    })
    setErrors(found)
    const firstBad = fields.find((field) => found[field])
    if (firstBad) {
      setPreviewing(false)
      setTimeout(() => document.getElementById(`blog-${firstBad}`)?.focus(), 0)
      return
    }

    const data = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      content: form.content.trim(),
      cover: form.cover,
      published: publish,
    }

    if (existing) {
      updateBlog(existing.id, data)
      notify(publish ? 'Your blog has been updated' : 'Draft saved')
      window.location.hash = publish ? `#/blog/${existing.id}` : '#/profile/blogs'
    } else {
      const newId = addBlog(data)
      notify(publish ? 'Your blog has been published' : 'Draft saved')
      window.location.hash = publish ? `#/blog/${newId}` : '#/profile/blogs'
    }
  }

  const fieldProps = (field) => ({
    id: `blog-${field}`,
    className: `field-input ${errors[field] ? 'has-error' : ''}`,
    value: form[field],
    onChange: (event) => update(field, event.target.value),
    'aria-invalid': errors[field] ? 'true' : 'false',
    'aria-describedby': errors[field] ? `blog-error-${field}` : undefined,
  })

  const error = (field) =>
    errors[field] ? (
      <p className="field-error" id={`blog-error-${field}`} role="alert">{errors[field]}</p>
    ) : null

  const publishedAlready = existing && existing.published

  return (
    <section className="section section-tight">
      <div className="container blog-editor">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#/blog">Food Blog</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{existing ? 'Edit blog' : 'Write a blog'}</span>
        </nav>

        <div className="editor-top">
          <h1>{existing ? 'Edit your blog' : 'Write a blog'}</h1>
          <div className="editor-toggle" role="group" aria-label="Editor view">
            <button type="button" className={!previewing ? 'is-on' : ''} aria-pressed={!previewing} onClick={() => setPreviewing(false)}>
              Write
            </button>
            <button type="button" className={previewing ? 'is-on' : ''} aria-pressed={previewing} onClick={() => setPreviewing(true)}>
              Preview
            </button>
          </div>
        </div>

        {previewing ? (
          <div className="editor-preview">
            <p className="hint preview-note">This is how your blog will look to readers.</p>
            <BlogArticle
              title={form.title}
              category={form.category}
              description={form.description}
              content={form.content}
              image={getBlogImage({ cover: form.cover, category: form.category })}
              author={getAuthor(user.id)}
              date={new Date().toISOString()}
              draft={!publishedAlready}
            />
          </div>
        ) : (
          <form className="share-form" noValidate onSubmit={(event) => event.preventDefault()} aria-label="Blog editor">
            <div className="field">
              <label htmlFor="blog-title">Title</label>
              <input type="text" placeholder="e.g. What I learned from 50 batches of naan" {...fieldProps('title')} />
              {error('title')}
            </div>

            <div className="field">
              <label htmlFor="blog-category">Category</label>
              <select
                id="blog-category"
                className="field-input"
                value={form.category}
                onChange={(event) => update('category', event.target.value)}
              >
                {blogCategories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>

            <PhotoUpload
              label="Cover image"
              title="Add a cover image"
              hint="No cover? We will pick a food photo for your category."
              value={form.cover}
              onChange={(cover) => setForm({ ...form, cover })}
            />

            <div className="field">
              <label htmlFor="blog-description">Short description</label>
              <textarea rows="2" placeholder="One or two sentences that make people want to read more" {...fieldProps('description')} />
              <p className="hint">{form.description.trim().length} / 200 characters</p>
              {error('description')}
            </div>

            <div className="field">
              <label htmlFor="blog-content">Blog content</label>
              <textarea rows="14" placeholder={'Write your story here.\n\nLeave a blank line to start a new paragraph.\n\n## Start a line with ## to add a heading'} {...fieldProps('content')} />
              {error('content')}
            </div>

            <div className="editor-actions">
              <button type="button" className="button button-primary button-large" onClick={() => save(true)}>
                {publishedAlready ? 'Update blog' : 'Publish blog'}
              </button>
              {!publishedAlready && (
                <button type="button" className="button button-outline button-large" onClick={() => save(false)}>
                  Save draft
                </button>
              )}
              <button type="button" className="text-button" onClick={() => setPreviewing(true)}>
                Preview
              </button>
            </div>
          </form>
        )}

        {previewing && (
          <div className="editor-actions">
            <button type="button" className="button button-primary button-large" onClick={() => save(true)}>
              {publishedAlready ? 'Update blog' : 'Publish blog'}
            </button>
            {!publishedAlready && (
              <button type="button" className="button button-outline button-large" onClick={() => save(false)}>
                Save draft
              </button>
            )}
            <button type="button" className="text-button" onClick={() => setPreviewing(false)}>
              Back to editing
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
