import { useEffect, useRef, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string };

/** Native <dialog>: focus trap, Esc and top-layer for free; backdrop click closes. */
export function Modal({ open, onClose, title, children, className = "max-w-md" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className={`modal m-auto w-[calc(100%-2rem)] overflow-hidden rounded-3xl border border-line bg-white p-0 text-ink shadow-[0_24px_80px_-20px_rgb(16_16_20/0.35)] backdrop:bg-ink/30 backdrop:backdrop-blur-sm ${className}`}
    >
      {open && (
        <div className="relative">
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 z-10 grid size-8 cursor-pointer place-items-center rounded-full bg-zinc-100 text-muted transition hover:rotate-90 hover:bg-zinc-200 hover:text-ink"
          >
            ✕
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
