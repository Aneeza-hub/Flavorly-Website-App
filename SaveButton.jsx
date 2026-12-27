import { useApp } from '../context/AppContext.jsx'

function Heart({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.6 5 6.1 5c2.1 0 3.7 1.2 4.4 2.5h3C14.2 6.2 15.8 5 17.9 5c3.5 0 5.2 3.6 3.7 6.9C19.5 16.4 12 21 12 21z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function SaveButton({ recipe, variant = 'chip', savedLabel = 'Saved' }) {
  const { isSaved, toggleSave } = useApp()
  const saved = isSaved(recipe.slug)
  const label = saved ? savedLabel : variant === 'large' ? 'Save recipe' : 'Save'

  return (
    <button
      type="button"
      className={`save-button save-${variant} ${saved ? 'is-saved' : ''}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${recipe.name} from saved recipes` : `Save ${recipe.name}`}
      onClick={() => toggleSave(recipe.slug, recipe.name)}
    >
      <Heart filled={saved} />
      <span>{label}</span>
    </button>
  )
}
