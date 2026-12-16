import { ArrowRight, CheckCircle2, Copy, ShoppingBag, Trash2 } from 'lucide-react';
import { GroceryList } from '../types/grocery';
import { formatShortDate, getListStats } from '../utils/formatters';

interface ListCardProps {
  list: GroceryList;
  onOpen: (id: string) => void;
  onDuplicate: (id: string) => void;
  onRequestDelete: (list: GroceryList) => void;
}

export function ListCard({
  list,
  onOpen,
  onDuplicate,
  onRequestDelete,
}: ListCardProps) {
  const stats = getListStats(list);
  const isCompleted = list.status === 'completed';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#E7E9E4] bg-white p-5 transition-all duration-150 hover:border-[#BFD8C7] hover:shadow-sm">
      <div>
        <button
          type="button"
          onClick={() => onOpen(list.id)}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A]"
        >
          {/* Quiet unboxed status kicker */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                <span className="text-[#15803D]">Completed</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                <span className="text-[#15803D]">Active</span>
              </>
            )}
            <span aria-hidden="true" className="text-[#9BA8A0]">
              ·
            </span>
            <span className="text-[#64746B]">
              {isCompleted && list.completedAt
                ? `Done ${formatShortDate(list.completedAt)}`
                : `Created ${formatShortDate(list.createdAt)}`}
            </span>
            {list.createdByName && (
              <>
                <span aria-hidden="true" className="text-[#9BA8A0]">
                  ·
                </span>
                <span className="text-[#64746B]">by {list.createdByName}</span>
              </>
            )}
          </div>

          <h3 className="font-display mt-2 truncate text-lg font-bold text-[#1A241E] transition-colors group-hover:text-[#15803D]">
            {list.name}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#526058] tabular-nums">
            <span>
              {stats.total} {stats.total === 1 ? 'item' : 'items'}
            </span>
            <span aria-hidden="true" className="text-[#9BA8A0]">
              ·
            </span>
            <span>{stats.purchased} purchased</span>
            {stats.remaining > 0 && (
              <>
                <span aria-hidden="true" className="text-[#9BA8A0]">
                  ·
                </span>
                <span>{stats.remaining} left</span>
              </>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EEF2EE]">
              <div
                className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
            <span className="w-10 text-right text-xs font-semibold text-[#35423A] tabular-nums">
              {stats.percentage}%
            </span>
          </div>
        </button>
      </div>

      {/* Card actions */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F1F3F0] pt-3.5">
        <button
          type="button"
          onClick={() => onOpen(list.id)}
          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold text-[#15803D] transition-colors hover:bg-[#F0F7F2] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
        >
          <span>{isCompleted ? 'Review List' : 'Open List'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onDuplicate(list.id)}
            title="Duplicate list as a fresh active copy"
            aria-label={`Duplicate ${list.name}`}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#526058] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Duplicate</span>
          </button>

          <button
            type="button"
            onClick={() => onRequestDelete(list)}
            title="Delete list"
            aria-label={`Delete ${list.name}`}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#64746B] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] focus-visible:outline-2 focus-visible:outline-[#DC2626]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
