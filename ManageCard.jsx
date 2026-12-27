// A card for "My recipes" / "My blogs". Shows View always, and Edit + Delete only to the owner.

import SafeImage from './SafeImage.jsx'
import DeleteButton from './DeleteButton.jsx'

export default function ManageCard({ image, title, label, meta, badge, href, editHref, onDelete }) {
  return (
    <article className="manage-card">
      <a href={href} className="manage-card-media">
        <SafeImage src={image} alt={title} />
        {badge && <span className="manage-badge">{badge}</span>}
      </a>
      <div className="manage-card-body">
        <span className="label">{label}</span>
        <h3><a href={href}>{title}</a></h3>
        {meta && <p className="manage-meta">{meta}</p>}
        <div className="manage-actions">
          <a href={href} className="button button-outline button-small">View</a>
          {editHref && <a href={editHref} className="button button-outline button-small">Edit</a>}
          {onDelete && <DeleteButton onConfirm={onDelete} what={title} />}
        </div>
      </div>
    </article>
  )
}
