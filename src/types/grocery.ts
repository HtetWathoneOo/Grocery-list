export type ListStatus = 'active' | 'completed';

export interface FamilyMember {
  id: string;
  email: string;
  displayName: string;
}

export interface GroceryItem {
  id: string;
  listId?: string;
  name: string;
  quantity?: string;
  note?: string;
  checked: boolean;
  addedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroceryList {
  id: string;
  name: string;
  status: ListStatus;
  items: GroceryItem[];
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type NavSection = 'dashboard' | 'active' | 'history';

export interface UndoState {
  id: string;
  message: string;
  restore: () => void | Promise<void>;
}
