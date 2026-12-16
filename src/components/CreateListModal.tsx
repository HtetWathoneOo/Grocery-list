import { FormEvent, useEffect, useRef, useState } from 'react';
import { X, ShoppingBasket } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

const SUGGESTED_NAMES = [
  'Weekly Groceries',
  'Monthly Shopping',
  'Party Shopping',
  'Kitchen Essentials',
];

export function CreateListModal({ isOpen, onClose, onCreate }: CreateListModalProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setError('');
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a name for your grocery list.');
      inputRef.current?.focus();
      return;
    }
    onCreate(trimmed);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="create-list-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-list-title"
        >
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#1A241E]/35 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full rounded-t-3xl border border-[#E7E9E4] bg-white p-6 shadow-xl sm:max-w-md sm:rounded-3xl"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#DCE1DC] sm:hidden" />

            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D]">
                  <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="create-list-title"
                    className="font-display text-lg font-bold text-[#1A241E]"
                  >
                    Create New List
                  </h2>
                  <p className="text-sm text-[#5C6B62]">
                    Give your shopping list a clear name.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#5C6B62] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="new-list-name"
                  className="block text-sm font-medium text-[#1A241E]"
                >
                  List name
                </label>
                <input
                  ref={inputRef}
                  id="new-list-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g., Weekly Groceries"
                  maxLength={80}
                  className="mt-2 block w-full min-h-[46px] rounded-xl border border-[#D8DDD8] bg-[#FAF9F6] px-4 py-2.5 text-base text-[#1A241E] placeholder-[#8A968E] transition-colors focus:border-[#16A34A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
                />
                {error && (
                  <p className="mt-1.5 text-xs font-medium text-[#DC2626]" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-[#5C6B62]">
                  Quick ideas
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SUGGESTED_NAMES.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        setName(suggestion);
                        setError('');
                        inputRef.current?.focus();
                      }}
                      className="min-h-[36px] whitespace-nowrap rounded-lg border border-[#E2E6E1] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#35423A] transition-colors hover:border-[#BFD8C7] hover:bg-[#F0F7F2] hover:text-[#15803D] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium text-[#526058] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] whitespace-nowrap rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
                >
                  Create &amp; Open List
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
