// An <img> that never shows a broken-image icon: if the file fails to load,
// a neat placeholder with the recipe name is shown instead.

import { useState } from 'react'
import { placeholderImage } from '../utils/images.js'

export default function SafeImage({ src, alt, className = '', ...rest }) {
  const [failed, setFailed] = useState(false)
  return (
    <img
      className={className}
      src={failed || !src ? placeholderImage(alt) : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      {...rest}
    />
  )
}
