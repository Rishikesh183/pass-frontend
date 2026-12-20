import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from './ui/button';

/**
 * Native modal <dialog>: the browser handles focus containment, Esc / back
 * gesture, the inert page behind it, and returning focus to the trigger.
 */
const ConfirmDialog = ({ entry, onConfirm, onClose }) => {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    // React's autoFocus prop focuses on mount instead of setting the attribute,
    // so set the real attribute: showModal() then focuses the safe action.
    cancelRef.current?.setAttribute('autofocus', '');
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (entry && !dialog.open) dialog.showModal();
  }, [entry]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const handleClose = () => {
      const choice = dialog.returnValue;
      dialog.returnValue = ''; // Esc sets no value; avoid a stale one leaking
      if (choice === 'delete') onConfirm();
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onConfirm, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-desc"
      closedby="any"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-danger" aria-hidden="true">
          <Trash2 size={18} />
        </span>
        <div>
          <h1 id="confirm-title" className="text-lg font-semibold">Delete this password?</h1>
          <p id="confirm-desc" className="mt-1 text-sm text-muted">
            The login for <strong className="text-fg break-all">{entry?.site}</strong> will be removed permanently.
            This can&apos;t be undone.
          </p>
        </div>
      </div>
      <form method="dialog" className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button ref={cancelRef} variant="outline" value="cancel">Cancel</Button>
        <Button variant="destructive" value="delete">Delete</Button>
      </form>
    </dialog>
  );
};

export default ConfirmDialog;
