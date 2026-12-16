import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  CheckCircle2,
  Copy,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { GroceryList } from '../types/grocery';
import { formatShortDate, getListStats } from '../utils/formatters';
import { EmptyState } from './EmptyState';
import { GroceryItemRow } from './GroceryItemRow';

interface ListDetailViewProps {
  list: GroceryList;
  onBack: () => void;
  onRenameList: (listId: string, name: string) => void;
  onAddItem: (
    listId: string,
    item: { name: string; quantity?: string; note?: string }
  ) => void;
  onToggleItem: (listId: string, itemId: string) => void;
  onUpdateItem: (
    listId: string,
    itemId: string,
    updates: { name: string; quantity?: string; note?: string }
  ) => void;
  onDeleteItem: (listId: string, itemId: string) => void;
  onMarkCompleted: (listId: string) => void;
  onReopenList: (listId: string) => void;
  onDuplicateList: (listId: string) => void;
  onRequestDeleteList: (list: GroceryList) => void;
}

export function ListDetailView({
  list,
  onBack,
  onRenameList,
  onAddItem,
  onToggleItem,
  onUpdateItem,
  onDeleteItem,
  onMarkCompleted,
  onReopenList,
  onDuplicateList,
  onRequestDeleteList,
}: ListDetailViewProps) {
  const [newName, setNewName] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newNote, setNewNote] = useState('');
  const [addError, setAddError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortUncheckedFirst, setSortUncheckedFirst] = useState(true);

  const [isRenamingList, setIsRenamingList] = useState(false);
  const [draftListName, setDraftListName] = useState(list.name);

  const itemInputRef = useRef<HTMLInputElement>(null);
  const stats = getListStats(list);
  const isCompleted = list.status === 'completed';

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setAddError('Enter an item name to add it to your list.');
      itemInputRef.current?.focus();
      return;
    }

    onAddItem(list.id, {
      name: trimmed,
      quantity: newQuantity.trim() || undefined,
      note: newNote.trim() || undefined,
    });

    setNewName('');
    setNewQuantity('');
    setNewNote('');
    setAddError('');
    itemInputRef.current?.focus();
  };

  const handleRenameSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftListName.trim();
    if (trimmed) {
      onRenameList(list.id, trimmed);
    } else {
      setDraftListName(list.name);
    }
    setIsRenamingList(false);
  };

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? list.items.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            (item.quantity && item.quantity.toLowerCase().includes(query)) ||
            (item.note && item.note.toLowerCase().includes(query))
        )
      : list.items;

    if (!sortUncheckedFirst) {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      if (a.checked === b.checked) return 0;
      return a.checked ? 1 : -1;
    });
  }, [list.items, searchQuery, sortUncheckedFirst]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      {/* Back navigation */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-2 py-2 text-sm font-medium text-[#526058] transition-colors hover:bg-[#EEF2EE] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Back to lists</span>
        </button>
      </div>

      {/* List Header & Progress Summary */}
      <section className="rounded-3xl border border-[#E7E9E4] bg-white p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            {/* Unboxed status + dates */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#5C6B62]">
              {isCompleted ? (
                <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  Active
                </span>
              )}
              <span aria-hidden="true" className="text-[#9BA8A0]">
                ·
              </span>
              <span>Created {formatShortDate(list.createdAt)}</span>
              {isCompleted && list.completedAt && (
                <>
                  <span aria-hidden="true" className="text-[#9BA8A0]">
                    ·
                  </span>
                  <span>Completed {formatShortDate(list.completedAt)}</span>
                </>
              )}
            </div>

            {/* Editable list title */}
            {isRenamingList ? (
              <form
                onSubmit={handleRenameSubmit}
                className="mt-2 flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  autoFocus
                  value={draftListName}
                  onChange={(e) => {
                    setDraftListName(e.target.value);
                    if (e.target.value.trim()) {
                      onRenameList(list.id, e.target.value.trim());
                    }
                  }}
                  maxLength={80}
                  aria-label="List name"
                  className="font-display min-h-[44px] flex-1 rounded-xl border border-[#16A34A] bg-[#FAF9F6] px-3 py-1.5 text-xl font-bold text-[#1A241E] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 sm:text-2xl"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803D]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Done
                </button>
              </form>
            ) : (
              <div className="mt-1.5 flex items-center gap-2">
                <h1 className="font-display truncate text-2xl font-bold tracking-tight text-[#1A241E] sm:text-3xl">
                  {list.name}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setDraftListName(list.name);
                    setIsRenamingList(true);
                  }}
                  aria-label="Rename list"
                  title="Rename list"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#64746B] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* List Action Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isCompleted ? (
              <>
                <button
                  type="button"
                  onClick={() => onDuplicateList(list.id)}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Duplicate List</span>
                </button>
                <button
                  type="button"
                  onClick={() => onReopenList(list.id)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCE1DC] bg-white px-3.5 py-2 text-sm font-medium text-[#35423A] transition-colors hover:bg-[#F5F7F5] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reopen</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onMarkCompleted(list.id)}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Mark List as Completed</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateList(list.id)}
                  aria-label="Duplicate list"
                  title="Duplicate list"
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCE1DC] bg-white px-3.5 py-2 text-sm font-medium text-[#35423A] transition-colors hover:bg-[#F5F7F5] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Duplicate</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onRequestDeleteList(list)}
              aria-label="Delete entire list"
              title="Delete list"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DCE1DC] bg-white px-3 py-2 text-sm font-medium text-[#64746B] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] focus-visible:outline-2 focus-visible:outline-[#DC2626]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Shopping List Progress Strip */}
        <div className="mt-6 border-t border-[#F0F2EF] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-medium text-[#35423A]">
              <span>
                {stats.total} {stats.total === 1 ? 'Item' : 'Items'}
              </span>
              <span aria-hidden="true" className="text-[#9BA8A0]">
                |
              </span>
              <span className="text-[#15803D]">{stats.purchased} Purchased</span>
              <span aria-hidden="true" className="text-[#9BA8A0]">
                |
              </span>
              <span>{stats.remaining} Remaining</span>
            </div>

            <span className="font-semibold text-[#1A241E]">
              Progress: {stats.percentage}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={stats.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Shopping list completion progress"
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2EE]"
          >
            <div
              className="h-full rounded-full bg-[#16A34A] transition-all duration-300 ease-out"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>
      </section>

      {/* Add Item Form */}
      <section aria-label="Add grocery item" className="mt-6">
        <form
          onSubmit={handleAddSubmit}
          className="rounded-3xl border border-[#E2E8E2] bg-white p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="add-item-name" className="sr-only">
                Grocery item name
              </label>
              <input
                ref={itemInputRef}
                id="add-item-name"
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (addError) setAddError('');
                }}
                placeholder="Add item (e.g., Milk, Eggs, Coffee)..."
                className="min-h-[46px] w-full rounded-xl border border-[#D8DDD8] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1A241E] placeholder-[#7B8880] transition-colors focus:border-[#16A34A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="add-item-qty" className="sr-only">
                Quantity (optional)
              </label>
              <input
                id="add-item-qty"
                type="text"
                value={newQuantity}
                onChange={(e) => setNewQuantity(e.target.value)}
                placeholder="Quantity (e.g., 2 bottles)"
                className="min-h-[46px] w-full rounded-xl border border-[#D8DDD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1A241E] placeholder-[#7B8880] transition-colors focus:border-[#16A34A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
              />
            </div>

            <div className="sm:col-span-4 flex gap-2">
              <div className="flex-1">
                <label htmlFor="add-item-note" className="sr-only">
                  Note (optional)
                </label>
                <input
                  id="add-item-note"
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Note (optional)"
                  className="min-h-[46px] w-full rounded-xl border border-[#D8DDD8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1A241E] placeholder-[#7B8880] transition-colors focus:border-[#16A34A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {addError && (
            <p className="mt-2 text-xs font-medium text-[#DC2626]" role="alert">
              {addError}
            </p>
          )}
        </form>
      </section>

      {/* Search & Sort Controls (shown when list has items) */}
      {list.items.length > 0 && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B8880]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items or notes..."
              aria-label="Search items in this list"
              className="min-h-[44px] w-full rounded-xl border border-[#E2E6E1] bg-white py-2 pr-10 pl-10 text-sm text-[#1A241E] placeholder-[#7B8880] transition-colors focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#64746B] hover:bg-[#F3F5F2] hover:text-[#1A241E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSortUncheckedFirst((prev) => !prev)}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#16A34A] ${
              sortUncheckedFirst
                ? 'border-[#BFD8C7] bg-[#F0F7F2] text-[#15803D]'
                : 'border-[#E2E6E1] bg-white text-[#526058] hover:bg-[#F5F7F5]'
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {sortUncheckedFirst ? 'Unchecked first' : 'Original order'}
            </span>
          </button>
        </div>
      )}

      {/* Items List */}
      <section aria-label="Grocery items" className="mt-4 pb-16">
        {list.items.length === 0 ? (
          <EmptyState
            variant="items"
            title="This grocery list is empty"
            description="Type an item name above and press Enter to add groceries, quantities, and helpful notes."
            actionLabel="Add First Item"
            onAction={() => itemInputRef.current?.focus()}
          />
        ) : visibleItems.length === 0 ? (
          <EmptyState
            variant="search"
            title="No matching items"
            description={`No groceries or notes matched "${searchQuery}".`}
            actionLabel="Clear Search"
            onAction={() => setSearchQuery('')}
          />
        ) : (
          <div className="space-y-2.5">
            {visibleItems.map((item) => (
              <GroceryItemRow
                key={item.id}
                item={item}
                onToggle={(itemId) => onToggleItem(list.id, itemId)}
                onUpdate={(itemId, updates) => onUpdateItem(list.id, itemId, updates)}
                onDelete={(itemId) => onDeleteItem(list.id, itemId)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
