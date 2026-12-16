import { FormEvent, useEffect, useRef, useState } from 'react';
import { Check, Pencil, StickyNote, Trash2, X } from 'lucide-react';
import { GroceryItem } from '../types/grocery';

interface GroceryItemRowProps {
  item: GroceryItem;
  onToggle: (itemId: string) => void;
  onUpdate: (
    itemId: string,
    updates: { name: string; quantity?: string; note?: string }
  ) => void;
  onDelete: (itemId: string) => void;
}

export function GroceryItemRow({
  item,
  onToggle,
  onUpdate,
  onDelete,
}: GroceryItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [name, setName] = useState(item.name);
  const [quantity, setQuantity] = useState(item.quantity ?? '');
  const [note, setNote] = useState(item.note ?? '');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEditing) {
      setName(item.name);
      setQuantity(item.quantity ?? '');
      setNote(item.note ?? '');
    }
  }, [item.name, item.quantity, item.note, isEditing]);

  useEffect(() => {
    if (isEditing) {
      nameInputRef.current?.focus();
    }
  }, [isEditing]);

  // Auto-save edits smoothly whenever fields change inside edit mode
  const commitEdit = (
    nextName: string,
    nextQuantity: string,
    nextNote: string
  ) => {
    const trimmedName = nextName.trim();
    if (!trimmedName) return;
    onUpdate(item.id, {
      name: trimmedName,
      quantity: nextQuantity.trim() || undefined,
      note: nextNote.trim() || undefined,
    });
  };

  const handleFinishEdit = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setName(item.name);
    } else {
      commitEdit(trimmedName, quantity, note);
    }
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleFinishEdit}
        className="rounded-2xl border border-[#BFD8C7] bg-[#F6FAF7] p-4 transition-colors"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor={`edit-name-${item.id}`}
              className="block text-xs font-medium text-[#526058]"
            >
              Item name
            </label>
            <input
              ref={nameInputRef}
              id={`edit-name-${item.id}`}
              type="text"
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                commitEdit(val, quantity, note);
              }}
              placeholder="Item name"
              className="mt-1 block min-h-[42px] w-full rounded-xl border border-[#D4DCD5] bg-white px-3 py-2 text-sm font-medium text-[#1A241E] focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor={`edit-qty-${item.id}`}
              className="block text-xs font-medium text-[#526058]"
            >
              Quantity (optional)
            </label>
            <input
              id={`edit-qty-${item.id}`}
              type="text"
              value={quantity}
              onChange={(e) => {
                const val = e.target.value;
                setQuantity(val);
                commitEdit(name, val, note);
              }}
              placeholder="e.g., 2 bottles"
              className="mt-1 block min-h-[42px] w-full rounded-xl border border-[#D4DCD5] bg-white px-3 py-2 text-sm text-[#1A241E] focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor={`edit-note-${item.id}`}
              className="block text-xs font-medium text-[#526058]"
            >
              Note (optional)
            </label>
            <input
              id={`edit-note-${item.id}`}
              type="text"
              value={note}
              onChange={(e) => {
                const val = e.target.value;
                setNote(val);
                commitEdit(name, quantity, val);
              }}
              placeholder="Brand, size, or instruction"
              className="mt-1 block min-h-[42px] w-full rounded-xl border border-[#D4DCD5] bg-white px-3 py-2 text-sm text-[#1A241E] focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setName(item.name);
              setQuantity(item.quantity ?? '');
              setNote(item.note ?? '');
              setIsEditing(false);
            }}
            className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium text-[#526058] transition-colors hover:bg-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Close
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#16A34A] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15803D]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Save
          </button>
        </div>
      </form>
    );
  }

  return (
    <div
      className={`group flex min-h-[60px] items-start justify-between gap-2 rounded-2xl border px-3 py-2.5 transition-all duration-150 sm:items-center sm:px-4 ${
        item.checked
          ? 'border-[#ECEFEA] bg-[#F8FAF8]'
          : 'border-[#E7E9E4] bg-white hover:border-[#C9DDD0]'
      }`}
    >
      {/* Left: Touch-friendly checkbox + item details */}
      <div className="flex min-w-0 flex-1 items-start gap-2 sm:items-center sm:gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={item.checked}
          aria-label={`Mark ${item.name} as ${item.checked ? 'unpurchased' : 'purchased'}`}
          onClick={() => onToggle(item.id)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-[#F0F7F2] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-all duration-150 ${
              item.checked
                ? 'border-[#16A34A] bg-[#16A34A] text-white'
                : 'border-[#B8C4BC] bg-white group-hover:border-[#16A34A]'
            }`}
          >
            {item.checked && <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggle(item.id)}
          className="min-w-0 flex-1 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-[#16A34A]"
        >
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={`text-base font-medium transition-colors duration-150 ${
                item.checked
                  ? 'text-[#7B8880] line-through decoration-[#9CA8A1] decoration-1'
                  : 'text-[#1A241E]'
              }`}
            >
              {item.name}
            </span>
            {item.quantity && (
              <span
                className={`text-sm transition-colors duration-150 ${
                  item.checked ? 'text-[#8C9891] line-through' : 'text-[#526058]'
                }`}
              >
                — {item.quantity}
              </span>
            )}
          </div>

          {item.note && (
            <div
              className={`mt-1 flex items-start gap-1.5 text-sm leading-snug ${
                item.checked ? 'text-[#8C9891]' : 'text-[#5C6B62]'
              }`}
            >
              <StickyNote
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#72937E]"
                aria-hidden="true"
              />
              <span className="break-words">{item.note}</span>
            </div>
          )}

          {item.addedByName && (
            <p className="mt-0.5 text-xs text-[#7B8880]">
              Added by {item.addedByName}
            </p>
          )}
        </button>
      </div>

      {/* Right: Edit and Delete controls */}
      <div className="flex shrink-0 items-center gap-1 pt-0.5 sm:pt-0">
        {confirmingDelete ? (
          <div className="flex items-center gap-1.5 rounded-xl bg-[#FEF2F2] px-2 py-1">
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="min-h-[36px] whitespace-nowrap rounded-lg bg-[#DC2626] px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C]"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="min-h-[36px] whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-[#526058] hover:bg-white"
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(false);
                setIsEditing(true);
              }}
              aria-label={`Edit ${item.name}`}
              title="Edit item"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[#64746B] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete ${item.name}`}
              title="Delete item"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[#64746B] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] focus-visible:outline-2 focus-visible:outline-[#DC2626]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
