// A tiny router based on the URL hash (for example  #/recipes  or  #/recipe/tiramisu).
// It needs no extra library and works with `npm run dev` with no server setup.

import { useEffect, useState } from 'react'

function readPath() {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const path = raw.split('?')[0]
  return path.startsWith('/') ? path : `/${path}`
}

export default function useHashRoute() {
  const [path, setPath] = useState(readPath)

  useEffect(() => {
    const onChange = () => {
      setPath(readPath())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return path
}
