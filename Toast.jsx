// Short confirmation message shown at the bottom of the screen.
// aria-live makes screen readers announce it as well.

import { useApp } from '../context/AppContext.jsx'

export default function Toast() {
  const { toast } = useApp()
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          {toast.message}
        </div>
      )}
    </div>
  )
}
