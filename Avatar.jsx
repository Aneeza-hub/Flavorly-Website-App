// Round profile picture. Shows the uploaded photo, or the person's initials.

import { initialsOf } from '../utils/format.js'

export default function Avatar({ person, size = 'md' }) {
  return (
    <span className={`avatar avatar-${size}`} aria-hidden="true">
      {person.avatar ? <img src={person.avatar} alt="" /> : initialsOf(person.name || '?')}
    </span>
  )
}
