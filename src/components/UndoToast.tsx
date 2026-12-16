import { RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { UndoState } from '../types/grocery';

interface UndoToastProps {
  undoState: UndoState | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ undoState, onUndo, onDismiss }: UndoToastProps) {
  return (
    <AnimatePresence>
      {undoState && (
        <motion.div
          key={undoState.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-[#1A241E] px-4 py-3 text-sm text-white shadow-lg sm:right-6 sm:bottom-6 sm:left-auto"
        >
          <span className="truncate font-medium">{undoState.message}</span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#27382E] px-3 py-1.5 text-xs font-semibold text-[#86EFAC] transition-colors hover:bg-[#31473A] focus-visible:outline-2 focus-visible:outline-[#86EFAC]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9CA8A1] transition-colors hover:bg-[#27382E] hover:text-white focus-visible:outline-2 focus-visible:outline-[#86EFAC]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
