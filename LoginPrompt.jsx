// Friendly message for pages that need an account.

export default function LoginPrompt({ title = 'Log in to continue', text, inline = false }) {
  return (
    <div className={`login-prompt ${inline ? 'login-prompt-inline' : ''}`}>
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="login-prompt-actions">
        <a href="#/login" className="button button-primary">Log in</a>
        <a href="#/signup" className="button button-outline">Join Flavorly</a>
      </div>
      <p className="hint">Demo accounts are stored in this browser only.</p>
    </div>
  )
}
