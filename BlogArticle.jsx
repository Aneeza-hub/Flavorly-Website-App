import SafeImage from './SafeImage.jsx'
import Avatar from './Avatar.jsx'
import { formatDate, readingTime } from '../utils/format.js'

function formatText(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : part
  )
}

export default function BlogArticle({
  title, category, description, content, image, author, date, draft
}) {
  const blocks = (content || '')
    .split(/\n{2,}/)
    .map(block => block.trim())
    .filter(Boolean)

  return (
    <article className="article">
      <header className="article-header">
        <p className="label">{category}</p>
        <h1>{title || 'Your blog title'}</h1>
        {description && <p className="article-lead">{description}</p>}

        <p className="author-line">
          <Avatar person={author} />
          <span>
            {author.username ? (
              <a href={`#/u/${author.username}`} className="author-link">
                <strong>{author.name}</strong>
              </a>
            ) : (
              <strong>{author.name}</strong>
            )}
            <span className="article-meta">
              {draft ? ' · Draft' : date ? ` · ${formatDate(date)}` : ''}
              {' · '}{readingTime(content)}
            </span>
          </span>
        </p>
      </header>

      <div className="article-cover">
        <SafeImage src={image} alt={title || 'Blog cover'} loading="eager" />
      </div>

      <div className="article-body">
        {blocks.length === 0 && (
          <p className="is-muted">Your blog content will appear here.</p>
        )}

        {blocks.map((block, index) => {
          const isH2 = block.startsWith('## ')
          const isH3 = block.startsWith('### ')
          const heading = isH3
            ? block.slice(4)
            : isH2
              ? block.slice(3)
              : block

          const plainHeading =
            !isH2 &&
            !isH3 &&
            block.length <= 65 &&
            !/[.!?]$/.test(block) &&
            !block.includes('\n')

          if (isH2 || plainHeading) {
            return <h2 key={index}>{formatText(heading)}</h2>
          }

          if (isH3) {
            return <h3 key={index}>{formatText(heading)}</h3>
          }

          return <p key={index}>{formatText(block)}</p>
        })}
      </div>
    </article>
  )
}