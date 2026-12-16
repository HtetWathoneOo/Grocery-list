import { useState } from 'react';
import { Plus, ShoppingBasket, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GroceryList, NavSection } from '../types/grocery';
import { EmptyState } from './EmptyState';
import { ListCard } from './ListCard';

const WELCOME_DISMISSED_KEY = 'my_grocery_list.welcome_noti_deleted.v1';

interface DashboardViewProps {
  lists: GroceryList[];
  activeSection: NavSection;
  onChangeSection: (section: NavSection) => void;
  onCreateNewList: () => void;
  onOpenList: (id: string) => void;
  onDuplicateList: (id: string) => void;
  onRequestDeleteList: (list: GroceryList) => void;
}

export function DashboardView({
  lists,
  activeSection,
  onChangeSection,
  onCreateNewList,
  onOpenList,
  onDuplicateList,
  onRequestDeleteList,
}: DashboardViewProps) {
  const [isNotiDeleted, setIsNotiDeleted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(WELCOME_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const handleDeleteNotification = () => {
    setIsNotiDeleted(true);
    try {
      window.localStorage.setItem(WELCOME_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage write errors in private mode
    }
  };

  const activeLists = lists.filter((l) => l.status === 'active');
  const completedLists = lists.filter((l) => l.status === 'completed');

  const showActive = activeSection === 'dashboard' || activeSection === 'active';
  const showCompleted = activeSection === 'dashboard' || activeSection === 'history';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Pop-up Notification Message (deletable after viewing) */}
      <AnimatePresence>
        {!isNotiDeleted && (
          <motion.section
            key="welcome-noti"
            role="status"
            aria-label="Welcome notification"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-18 right-4 left-4 z-30 ml-auto max-w-md rounded-2xl border border-[#D1E7D8] bg-white p-4 shadow-lg shadow-[#1A241E]/10 sm:top-20 sm:right-6 sm:left-auto sm:w-full sm:p-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#15803D]">
                <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h1 className="font-display text-base font-bold tracking-tight text-[#1A241E] text-balance sm:text-lg">
                    Let&apos;s get shopping!
                  </h1>
                  <button
                    type="button"
                    onClick={handleDeleteNotification}
                    aria-label="Delete notification"
                    title="Delete notification"
                    className="-mt-1 -mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64746B] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-[#526058] sm:text-sm">
                  Keep your grocery runs calm and organized. Create lists, jot down notes,
                  check off items in the aisle, and reuse past lists anytime.
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onCreateNewList}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#16A34A] px-3.5 py-1.5 text-xs font-semibold text-white transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
                  >
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Create New List</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteNotification}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2E6E1] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#526058] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Delete message</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Mobile section tabs (in flow, zero sticky height overhead) */}
      <div className="flex items-center gap-1 rounded-xl bg-[#EEF2EE] p-1 md:hidden">
        {(
          [
            { id: 'dashboard', label: 'All Lists' },
            { id: 'active', label: `Active (${activeLists.length})` },
            { id: 'history', label: `Completed (${completedLists.length})` },
          ] as const
        ).map((tab) => {
          const selected = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeSection(tab.id)}
              className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selected
                  ? 'bg-white text-[#1A241E] shadow-xs'
                  : 'text-[#526058] hover:text-[#1A241E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Completely empty app state */}
      {lists.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            variant="lists"
            title="No grocery lists yet"
            description="Create your first shopping list to add items, keep personal notes, and track what is in your basket."
            actionLabel="Create Your First List"
            onAction={onCreateNewList}
          />
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {/* Active Lists Section */}
          {showActive && (
            <section aria-labelledby="active-lists-heading">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-2.5">
                  <h2
                    id="active-lists-heading"
                    className="font-display text-xl font-bold text-[#1A241E]"
                  >
                    Active Lists
                  </h2>
                  <span className="text-sm font-medium text-[#64746B] tabular-nums">
                    {activeLists.length}
                  </span>
                </div>
              </div>

              {activeLists.length === 0 ? (
                <EmptyState
                  variant="lists"
                  title="No active grocery lists"
                  description="All caught up! Start a fresh list for your next market trip or duplicate one from your completed history."
                  actionLabel="Create New List"
                  onAction={onCreateNewList}
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                  {activeLists.map((list) => (
                    <ListCard
                      key={list.id}
                      list={list}
                      onOpen={onOpenList}
                      onDuplicate={onDuplicateList}
                      onRequestDelete={onRequestDeleteList}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Completed Lists / History Section */}
          {showCompleted && (
            <section aria-labelledby="completed-lists-heading">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-2.5">
                  <h2
                    id="completed-lists-heading"
                    className="font-display text-xl font-bold text-[#1A241E]"
                  >
                    Completed Lists
                  </h2>
                  <span className="text-sm font-medium text-[#64746B] tabular-nums">
                    {completedLists.length}
                  </span>
                </div>
                <p className="hidden text-sm text-[#64746B] sm:block">
                  Saved shopping history you can review or duplicate anytime
                </p>
              </div>

              {completedLists.length === 0 ? (
                <EmptyState
                  variant="completed"
                  title="No completed lists yet"
                  description="When you finish a shopping trip and mark a list as completed, it stays saved right here for future reference or reuse."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                  {completedLists.map((list) => (
                    <ListCard
                      key={list.id}
                      list={list}
                      onOpen={onOpenList}
                      onDuplicate={onDuplicateList}
                      onRequestDelete={onRequestDeleteList}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
