import { useState } from 'react';
import Dialog from './Dialog';

type Props = { open: boolean; title: string; text: string; action: string; onClose: () => void; onConfirm: () => Promise<void> };

/** Asks before something that cannot be taken back. */
export default function Confirm({ open, title, text, action, onClose, onConfirm }: Props) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="p-5">
        <p className="text-lg">{text}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className="btn-soft" onClick={onClose}>Keep it</button>
          <button
            type="button"
            className="btn-danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onConfirm();
              setBusy(false);
            }}
          >
            {busy ? 'One moment…' : action}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
