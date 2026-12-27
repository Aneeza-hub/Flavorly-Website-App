// Optional photo upload with preview, change/remove and friendly validation.
// Used for recipe photos, blog covers and profile pictures.
// The chosen photo is resized in the browser so it stays small enough to be remembered
// in the browser. A real backend would store the file on a server instead.

import { useRef, useState } from 'react'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i
const MAX_FILE_MB = 5

function readAndShrink(file, maxSide) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('read'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('decode'))
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#FFFFFF' // PNG transparency becomes white
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export default function PhotoUpload({
  value,
  onChange,
  label = 'Upload recipe photo',
  optional = true,
  title = 'Add a photo of your dish',
  hint = 'No photo? We will use the category picture.',
  maxSide = 1200,
  round = false,
}) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    setError('')

    const typeOk = ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.test(file.name)
    if (!typeOk) {
      setError('That file type is not supported. Please choose a JPG, JPEG, PNG or WEBP image.')
      return
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      const size = (file.size / (1024 * 1024)).toFixed(1)
      setError(`That photo is ${size} MB. Please choose one smaller than ${MAX_FILE_MB} MB.`)
      return
    }

    setBusy(true)
    try {
      onChange(await readAndShrink(file, maxSide))
    } catch {
      setError('We could not open that image. Please try a different photo.')
    } finally {
      setBusy(false)
    }
  }

  const pick = (event) => {
    handleFile(event.target.files[0])
    event.target.value = '' // lets the same file be chosen again later
  }

  const remove = () => {
    onChange(null)
    setError('')
  }

  const drop = (event) => {
    event.preventDefault()
    setDragging(false)
    handleFile(event.dataTransfer.files[0])
  }

  return (
    <div className="field photo-upload">
      <span className="photo-label" id="photo-label">
        {label} {optional && <em>(optional)</em>}
      </span>

      <input
        ref={inputRef}
        id="field-photo"
        type="file"
        className="visually-hidden"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={pick}
        aria-labelledby="photo-label"
        aria-describedby={error ? 'error-photo' : 'photo-hint'}
      />

      {value ? (
        <div className={`photo-preview ${round ? 'photo-preview-round' : ''}`}>
          <img src={value} alt="Preview of your selected photo" />
          <div className="photo-preview-actions">
            <button type="button" className="button button-outline" onClick={() => inputRef.current?.click()}>
              Change photo
            </button>
            <button type="button" className="text-button text-button-danger" onClick={remove}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor="field-photo"
          className={`photo-drop ${dragging ? 'is-dragging' : ''} ${error ? 'has-error' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={drop}
        >
          <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" focusable="false">
            <rect x="5" y="9" width="38" height="30" rx="4" fill="none" stroke="currentColor" strokeWidth="2.4" />
            <circle cx="17" cy="20" r="4" fill="none" stroke="currentColor" strokeWidth="2.4" />
            <path d="M6 35l11-10 8 7 6-5 12 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
          <strong>{busy ? 'Preparing your photo…' : title}</strong>
          <span>Click to browse, or drag a photo here</span>
          <span className="photo-drop-button">Choose photo</span>
        </label>
      )}

      {error ? (
        <p className="field-error" id="error-photo" role="alert">{error}</p>
      ) : (
        <p className="hint" id="photo-hint">
          JPG, JPEG, PNG or WEBP, up to {MAX_FILE_MB} MB. {hint}
        </p>
      )}
    </div>
  )
}
