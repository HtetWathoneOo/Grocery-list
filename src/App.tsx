import { Component, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { motion } from 'motion/react';
import { AuthView } from './components/AuthView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CreateListModal } from './components/CreateListModal';
import { DashboardView } from './components/DashboardView';
import { ListDetailView } from './components/ListDetailView';
import { SchemaSetupCard, SetupErrorDetails } from './components/SchemaSetupCard';
import { TopBar } from './components/TopBar';
import { UndoToast } from './components/UndoToast';
import { supabase } from './lib/supabase';
import { groceryApi, SchemaSetupError } from './services/groceryApi';
import {
  FamilyMember,
  GroceryItem,
  GroceryList,
  NavSection,
  UndoState,
} from './types/grocery';
import { createId } from './utils/formatters';

function toFamilyMember(user: User): FamilyMember {
  const metadataName =
    typeof user.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name.trim()
      : '';
  const email = user.email ?? '';
  const fallbackName = email ? email.split('@')[0] : 'Family Member';
  return {
    id: user.id,
    email,
    displayName: metadataName || fallbackName,
  };
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4">
          <div className="max-w-sm rounded-3xl border border-[#E7E9E4] bg-white p-6 text-center shadow-sm">
            <h1 className="font-display text-lg font-bold text-[#1A241E]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#526058]">
              Let&apos;s refresh the view and get back to your grocery lists.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              Reload View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function GroceryApp() {
  const [authLoading, setAuthLoading] = useState(true);
  const [currentMember, setCurrentMember] = useState<FamilyMember | null>(null);

  const [lists, setLists] = useState<GroceryList[]>([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [needsSchemaSetup, setNeedsSchemaSetup] = useState(false);
  const [schemaErrorDetails, setSchemaErrorDetails] =
    useState<SetupErrorDetails | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [listPendingDelete, setListPendingDelete] = useState<GroceryList | null>(
    null
  );
  const [undoState, setUndoState] = useState<UndoState | null>(null);

  const undoTimerRef = useRef<number | null>(null);

  const loadFamilyLists = useCallback(async (showSpinner = false) => {
    if (showSpinner) setListsLoading(true);
    setSyncError(null);
    try {
      const fetched = await groceryApi.fetchLists();
      setLists(fetched);
      setNeedsSchemaSetup(false);
      setSchemaErrorDetails(null);
    } catch (err) {
      if (err instanceof SchemaSetupError) {
        setNeedsSchemaSetup(true);
        setSchemaErrorDetails({
          message: err.message,
          code: err.code,
          hint: err.hint,
          hasToken: err.hasToken,
        });
      } else if (err instanceof Error) {
        setSyncError(err.message);
      } else {
        setSyncError('Unable to load shared family lists.');
      }
    } finally {
      if (showSpinner) setListsLoading(false);
    }
  }, []);

  const updateMemberSafely = useCallback((user: User | null) => {
    if (!user) {
      setCurrentMember(null);
      return;
    }
    const next = toFamilyMember(user);
    setCurrentMember((prev) =>
      prev &&
      prev.id === next.id &&
      prev.email === next.email &&
      prev.displayName === next.displayName
        ? prev
        : next
    );
  }, []);

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      updateMemberSafely(data.session?.user ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        updateMemberSafely(session.user);
      } else {
        setCurrentMember(null);
        setLists([]);
        setSelectedListId(null);
        setNeedsSchemaSetup(false);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [updateMemberSafely]);

  const currentMemberId = currentMember?.id ?? null;

  useEffect(() => {
    if (!currentMemberId) return;
    void loadFamilyLists(true);

    const unsubscribe = groceryApi.subscribeToChanges(() => {
      void loadFamilyLists(false);
    });

    return () => {
      unsubscribe();
    };
  }, [currentMemberId, loadFamilyLists]);

  const showUndo = useCallback(
    (message: string, restore: () => void | Promise<void>) => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
      setUndoState({
        id: createId('undo'),
        message,
        restore,
      });
      undoTimerRef.current = window.setTimeout(() => {
        setUndoState(null);
        undoTimerRef.current = null;
      }, 5500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const selectedList = useMemo(
    () => lists.find((l) => l.id === selectedListId) ?? null,
    [lists, selectedListId]
  );

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleNavigate = (section: NavSection) => {
    setSelectedListId(null);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateList = async (name: string) => {
    if (!currentMember) return;
    setSyncError(null);
    try {
      const created = await groceryApi.createList(name, currentMember);
      setLists((prev) => [created, ...prev.filter((l) => l.id !== created.id)]);
      setSelectedListId(created.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof SchemaSetupError) {
        setNeedsSchemaSetup(true);
      } else {
        setSyncError(
          err instanceof Error ? err.message : 'Could not create list.'
        );
      }
    }
  };

  const handleOpenList = (listId: string) => {
    setSelectedListId(listId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRenameList = async (listId: string, name: string) => {
    const now = new Date().toISOString();
    setLists((prev) =>
      prev.map((l) => (l.id === listId ? { ...l, name, updatedAt: now } : l))
    );
    try {
      await groceryApi.renameList(listId, name);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Could not rename list.');
      void loadFamilyLists(false);
    }
  };

  const handleAddItem = async (
    listId: string,
    payload: { name: string; quantity?: string; note?: string }
  ) => {
    if (!currentMember) return;
    setSyncError(null);
    try {
      const added = await groceryApi.addItem(listId, payload, currentMember);
      const now = new Date().toISOString();
      setLists((prev) =>
        prev.map((l) =>
          l.id === listId
            ? {
                ...l,
                updatedAt: now,
                items: [added, ...l.items.filter((i) => i.id !== added.id)],
              }
            : l
        )
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Could not add item.');
    }
  };

  const handleToggleItem = async (listId: string, itemId: string) => {
    const targetList = lists.find((l) => l.id === listId);
    const targetItem = targetList?.items.find((i) => i.id === itemId);
    if (!targetItem) return;

    const nextChecked = !targetItem.checked;
    const now = new Date().toISOString();

    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              updatedAt: now,
              items: l.items.map((item) =>
                item.id === itemId
                  ? { ...item, checked: nextChecked, updatedAt: now }
                  : item
              ),
            }
          : l
      )
    );

    try {
      await groceryApi.toggleItem(itemId, nextChecked);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Could not update item.'
      );
      void loadFamilyLists(false);
      return;
    }

    showUndo(
      nextChecked
        ? `Checked "${targetItem.name}"`
        : `Unchecked "${targetItem.name}"`,
      async () => {
        const undoTime = new Date().toISOString();
        setLists((prev) =>
          prev.map((l) =>
            l.id === listId
              ? {
                  ...l,
                  updatedAt: undoTime,
                  items: l.items.map((item) =>
                    item.id === itemId
                      ? { ...item, checked: !nextChecked, updatedAt: undoTime }
                      : item
                  ),
                }
              : l
          )
        );
        await groceryApi.toggleItem(itemId, !nextChecked);
      }
    );
  };

  const handleUpdateItem = async (
    listId: string,
    itemId: string,
    updates: { name: string; quantity?: string; note?: string }
  ) => {
    const now = new Date().toISOString();
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              updatedAt: now,
              items: l.items.map((item) =>
                item.id === itemId
                  ? {
                      ...item,
                      name: updates.name,
                      quantity: updates.quantity,
                      note: updates.note,
                      updatedAt: now,
                    }
                  : item
              ),
            }
          : l
      )
    );

    try {
      await groceryApi.updateItem(itemId, updates);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Could not save item changes.'
      );
      void loadFamilyLists(false);
    }
  };

  const handleDeleteItem = async (listId: string, itemId: string) => {
    if (!currentMember) return;
    const targetList = lists.find((l) => l.id === listId);
    if (!targetList) return;

    const itemIndex = targetList.items.findIndex((i) => i.id === itemId);
    if (itemIndex === -1) return;
    const deletedItem: GroceryItem = targetList.items[itemIndex];
    const now = new Date().toISOString();

    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              updatedAt: now,
              items: l.items.filter((item) => item.id !== itemId),
            }
          : l
      )
    );

    try {
      await groceryApi.deleteItem(itemId);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Could not delete item.'
      );
      void loadFamilyLists(false);
      return;
    }

    showUndo(`Deleted "${deletedItem.name}"`, async () => {
      const restored = await groceryApi.restoreItem(
        listId,
        deletedItem,
        currentMember
      );
      setLists((prev) =>
        prev.map((l) => {
          if (l.id !== listId) return l;
          if (l.items.some((item) => item.id === restored.id)) return l;
          const nextItems = [...l.items];
          const insertIndex = Math.min(itemIndex, nextItems.length);
          nextItems.splice(insertIndex, 0, restored);
          return {
            ...l,
            updatedAt: new Date().toISOString(),
            items: nextItems,
          };
        })
      );
    });
  };

  const handleMarkCompleted = async (listId: string) => {
    const targetList = lists.find((l) => l.id === listId);
    if (!targetList) return;

    const previousStatus = targetList.status;
    const previousCompletedAt = targetList.completedAt;
    const now = new Date().toISOString();

    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              status: 'completed',
              completedAt: now,
              updatedAt: now,
            }
          : l
      )
    );

    setSelectedListId(null);
    setActiveSection('dashboard');

    try {
      await groceryApi.markListCompleted(listId);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Could not complete list.'
      );
      void loadFamilyLists(false);
      return;
    }

    showUndo(`Completed "${targetList.name}"`, async () => {
      await groceryApi.restoreListStatus(
        listId,
        previousStatus,
        previousCompletedAt
      );
      setLists((prev) =>
        prev.map((l) =>
          l.id === listId
            ? {
                ...l,
                status: previousStatus,
                completedAt: previousCompletedAt,
                updatedAt: new Date().toISOString(),
              }
            : l
        )
      );
      setSelectedListId(listId);
    });
  };

  const handleReopenList = async (listId: string) => {
    const now = new Date().toISOString();
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              status: 'active',
              completedAt: undefined,
              updatedAt: now,
            }
          : l
      )
    );

    try {
      await groceryApi.reopenList(listId);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Could not reopen list.'
      );
      void loadFamilyLists(false);
    }
  };

  const handleDuplicateList = async (listId: string) => {
    if (!currentMember) return;
    const source = lists.find((l) => l.id === listId);
    if (!source) return;

    try {
      const duplicatedList = await groceryApi.duplicateList(source, currentMember);
      setLists((prev) => [
        duplicatedList,
        ...prev.filter((l) => l.id !== duplicatedList.id),
      ]);
      setSelectedListId(duplicatedList.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Could not duplicate list.'
      );
    }
  };

  const handleConfirmDeleteList = async () => {
    if (!listPendingDelete || !currentMember) return;
    const deleted = listPendingDelete;
    const deletedIndex = lists.findIndex((l) => l.id === deleted.id);

    setLists((prev) => prev.filter((l) => l.id !== deleted.id));
    if (selectedListId === deleted.id) {
      setSelectedListId(null);
    }
    setListPendingDelete(null);

    try {
      await groceryApi.deleteList(deleted.id);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Could not delete list.'
      );
      void loadFamilyLists(false);
      return;
    }

    showUndo(`Deleted list "${deleted.name}"`, async () => {
      const restored = await groceryApi.restoreDeletedList(deleted, currentMember);
      setLists((prev) => {
        if (prev.some((l) => l.id === restored.id)) return prev;
        const next = [...prev];
        const insertIndex =
          deletedIndex >= 0 ? Math.min(deletedIndex, next.length) : 0;
        next.splice(insertIndex, 0, restored);
        return next;
      });
    });
  };

  const handleTriggerUndo = () => {
    if (!undoState) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    void undoState.restore();
    setUndoState(null);
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4">
        <div className="text-center">
          <p className="font-display text-lg font-semibold text-[#1A241E]">
            My Grocery List
          </p>
          <p className="mt-1 text-sm text-[#5C6B62]">Loading family session...</p>
        </div>
      </div>
    );
  }

  if (!currentMember) {
    return <AuthView />;
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1A241E]">
      <TopBar
        activeSection={activeSection}
        isDetailView={selectedList !== null}
        currentMember={currentMember}
        onNavigate={handleNavigate}
        onCreateNewList={() => setIsCreateModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {syncError && (
        <div
          role="alert"
          className="mx-auto mt-4 max-w-6xl px-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
            <span>{syncError}</span>
            <button
              type="button"
              onClick={() => setSyncError(null)}
              className="shrink-0 font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main>
        {needsSchemaSetup ? (
          <SchemaSetupCard
            errorDetails={schemaErrorDetails}
            isRetrying={listsLoading}
            onRetry={() => void loadFamilyLists(true)}
            onSignOut={() => void handleSignOut()}
          />
        ) : listsLoading ? (
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-44 animate-pulse rounded-2xl border border-[#E7E9E4] bg-white p-5"
                >
                  <div className="h-3 w-24 rounded bg-[#EEF2EE]" />
                  <div className="mt-3 h-5 w-44 rounded bg-[#EEF2EE]" />
                  <div className="mt-3 h-3 w-32 rounded bg-[#EEF2EE]" />
                  <div className="mt-6 h-2 w-full rounded bg-[#EEF2EE]" />
                </div>
              ))}
            </div>
          </div>
        ) : selectedList ? (
          <motion.div
            key={`detail-${selectedList.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <ListDetailView
              list={selectedList}
              onBack={() => setSelectedListId(null)}
              onRenameList={handleRenameList}
              onAddItem={handleAddItem}
              onToggleItem={handleToggleItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onMarkCompleted={handleMarkCompleted}
              onReopenList={handleReopenList}
              onDuplicateList={handleDuplicateList}
              onRequestDeleteList={setListPendingDelete}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`dashboard-${activeSection}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <DashboardView
              lists={lists}
              activeSection={activeSection}
              onChangeSection={setActiveSection}
              onCreateNewList={() => setIsCreateModalOpen(true)}
              onOpenList={handleOpenList}
              onDuplicateList={handleDuplicateList}
              onRequestDeleteList={setListPendingDelete}
            />
          </motion.div>
        )}
      </main>

      <CreateListModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateList}
      />

      <ConfirmDialog
        isOpen={listPendingDelete !== null}
        title="Delete grocery list?"
        description={
          listPendingDelete
            ? `"${listPendingDelete.name}" and its ${listPendingDelete.items.length} ${
                listPendingDelete.items.length === 1 ? 'item' : 'items'
              } will be removed from your family lists.`
            : ''
        }
        confirmLabel="Delete List"
        onConfirm={() => void handleConfirmDeleteList()}
        onCancel={() => setListPendingDelete(null)}
      />

      <UndoToast
        undoState={undoState}
        onUndo={handleTriggerUndo}
        onDismiss={() => setUndoState(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <GroceryApp />
    </AppErrorBoundary>
  );
}
