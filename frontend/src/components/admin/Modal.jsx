import { useEffect, useRef } from "react";

// Pop-up built on the native <dialog> element: Esc closes it and focus stays inside while open.
export default function Modal({ open, onClose, title, children, size = "max-w-3xl" }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onMouseDown={(event) => { if (event.target === dialogRef.current) onClose(); }}
      aria-labelledby="modal-title"
      className={`m-auto max-h-[92vh] w-[calc(100%-2rem)] ${size} overflow-y-auto rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-velvet/70 backdrop:backdrop-blur-sm`}
    >
      {open && (
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink/10 bg-white px-6 py-4">
            <h2 id="modal-title" className="font-display text-3xl font-extrabold uppercase tracking-wide text-velvet">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close"
              className="grid size-9 place-items-center rounded-full text-xl text-dim transition hover:bg-screen">
              ✕
            </button>
          </div>
          <div className="px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}