// Two-step delete: the first click asks "Are you sure?", the second click deletes.

import { useState } from 'react'

export default function DeleteButton({ onConfirm, label = 'Delete', what = 'this item' }) {
  const [asking, setAsking] = useState(false)

  if (!asking) {
    return (
      <button type="button" className="text-button text-button-danger" onClick={() => setAsking(true)}>
        {label}
      </button>
    )
  }

  return (
    <span className="confirm-delete" role="group" aria-label={`Confirm deleting ${what}`}>
      <button type="button" className="button button-danger button-small" onClick={onConfirm}>
        Yes, delete
      </button>
      <button type="button" className="text-button" onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  )
}
