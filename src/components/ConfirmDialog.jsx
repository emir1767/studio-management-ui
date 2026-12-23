// Silmeden önce kaydı adıyla gösterir; istek yalnızca onaydan sonra gönderilir.
import { useEffect, useRef, useState } from 'react';
import { ErrorMessage } from './Feedback.jsx';

// alternative: API silmeyi 409 ile engellerse önerilen ikinci yol ({ label, run }).
export default function ConfirmDialog({ title, children, confirmLabel, onConfirm, onClose, alternative }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const blocked = error?.status === 409;

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  async function run(action) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <div className="confirm-text">{children}</div>
      <ErrorMessage error={error} />
      <div className="form-actions">
        <button type="button" className="button secondary" autoFocus disabled={busy} onClick={onClose}>
          {blocked ? 'Kapat' : 'Vazgeç'}
        </button>
        {!blocked && (
          <button type="button" className="button danger" disabled={busy} onClick={() => run(onConfirm)}>
            {busy ? 'Siliniyor…' : confirmLabel}
          </button>
        )}
        {blocked && alternative && (
          <button type="button" className="button primary" disabled={busy} onClick={() => run(alternative.run)}>
            {alternative.label}
          </button>
        )}
      </div>
    </dialog>
  );
}
