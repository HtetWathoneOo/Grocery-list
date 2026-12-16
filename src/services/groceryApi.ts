import { supabase } from '../lib/supabase';
import { FamilyMember, GroceryItem, GroceryList, ListStatus } from '../types/grocery';

interface DbListRow {
  id: string;
  name: string;
  status: ListStatus;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  grocery_items?: DbItemRow[] | null;
}

interface DbItemRow {
  id: string;
  list_id: string;
  name: string;
  quantity: string | null;
  note: string | null;
  checked: boolean;
  added_by_name: string | null;
  created_at: string;
  updated_at: string;
}

export class SchemaSetupError extends Error {
  code?: string;
  hint?: string;
  hasToken?: boolean;

  constructor(
    message: string,
    details?: { code?: string; hint?: string; hasToken?: boolean }
  ) {
    super(message);
    this.name = 'SchemaSetupError';
    this.code = details?.code;
    this.hint = details?.hint;
    this.hasToken = details?.hasToken;
  }
}

function isSetupOrPermissionError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message ?? '').toLowerCase();
  return (
    error.code === '42P01' ||
    error.code === '42501' ||
    error.code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('permission denied')
  );
}

async function ensureActiveToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  if (data.session?.access_token) {
    return data.session.access_token;
  }
  const { data: refreshed } = await supabase.auth.refreshSession();
  return refreshed.session?.access_token ?? null;
}

function mapItem(row: DbItemRow): GroceryItem {
  return {
    id: row.id,
    listId: row.list_id,
    name: row.name,
    quantity: row.quantity ?? undefined,
    note: row.note ?? undefined,
    checked: row.checked,
    addedByName: row.added_by_name ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapList(row: DbListRow): GroceryList {
  const rawItems = Array.isArray(row.grocery_items) ? row.grocery_items : [];
  const sortedItems = [...rawItems].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return {
    id: row.id,
    name: row.name,
    status: row.status === 'completed' ? 'completed' : 'active',
    createdByName: row.created_by_name ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at ?? undefined,
    items: sortedItems.map(mapItem),
  };
}

export const groceryApi = {
  async fetchLists(): Promise<GroceryList[]> {
    const token = await ensureActiveToken();
    if (!token) {
      throw new SchemaSetupError('Your login session expired. Please sign out and sign back in.', {
        code: 'NO_SESSION',
        hasToken: false,
      });
    }

    const { data, error } = await supabase
      .from('grocery_lists')
      .select(
        'id, name, status, created_by_name, created_at, updated_at, completed_at, grocery_items(id, list_id, name, quantity, note, checked, added_by_name, created_at, updated_at)'
      )
      .order('created_at', { ascending: false });

    if (error) {
      if (isSetupOrPermissionError(error)) {
        throw new SchemaSetupError(error.message, {
          code: error.code,
          hint: error.hint ?? undefined,
          hasToken: Boolean(token),
        });
      }
      throw new Error(error.message);
    }

    return ((data ?? []) as DbListRow[]).map(mapList);
  },

  async createList(name: string, member: FamilyMember): Promise<GroceryList> {
    const cleanName = name.trim().slice(0, 120);
    if (!cleanName) {
      throw new Error('List name is required.');
    }

    const token = await ensureActiveToken();
    const { data, error } = await supabase
      .from('grocery_lists')
      .insert({
        name: cleanName,
        status: 'active',
        created_by: member.id,
        created_by_name: member.displayName,
      })
      .select('id, name, status, created_by_name, created_at, updated_at, completed_at')
      .single();

    if (error) {
      if (isSetupOrPermissionError(error)) {
        throw new SchemaSetupError(error.message, {
          code: error.code,
          hint: error.hint ?? undefined,
          hasToken: Boolean(token),
        });
      }
      throw new Error(error.message);
    }

    return mapList({ ...(data as DbListRow), grocery_items: [] });
  },

  async renameList(listId: string, name: string): Promise<void> {
    const cleanName = name.trim().slice(0, 120);
    if (!cleanName) return;

    const { error } = await supabase
      .from('grocery_lists')
      .update({
        name: cleanName,
        updated_at: new Date().toISOString(),
      })
      .eq('id', listId);

    if (error) throw new Error(error.message);
  },

  async markListCompleted(listId: string): Promise<void> {
    const now = new Date().toISOString();
    const { error } = await supabase
      .from('grocery_lists')
      .update({
        status: 'completed',
        completed_at: now,
        updated_at: now,
      })
      .eq('id', listId);

    if (error) throw new Error(error.message);
  },

  async reopenList(listId: string): Promise<void> {
    const now = new Date().toISOString();
    const { error } = await supabase
      .from('grocery_lists')
      .update({
        status: 'active',
        completed_at: null,
        updated_at: now,
      })
      .eq('id', listId);

    if (error) throw new Error(error.message);
  },

  async restoreListStatus(
    listId: string,
    status: ListStatus,
    completedAt?: string
  ): Promise<void> {
    const { error } = await supabase
      .from('grocery_lists')
      .update({
        status,
        completed_at: completedAt ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', listId);

    if (error) throw new Error(error.message);
  },

  async duplicateList(
    source: GroceryList,
    member: FamilyMember
  ): Promise<GroceryList> {
    const baseName = source.name.replace(/\s*\(Copy\)$/i, '').trim();
    const copyName = `${baseName} (Copy)`.slice(0, 120);

    const { data: createdList, error: listError } = await supabase
      .from('grocery_lists')
      .insert({
        name: copyName,
        status: 'active',
        created_by: member.id,
        created_by_name: member.displayName,
      })
      .select('id, name, status, created_by_name, created_at, updated_at, completed_at')
      .single();

    if (listError) throw new Error(listError.message);

    const listRow = createdList as DbListRow;

    if (source.items.length === 0) {
      return mapList({ ...listRow, grocery_items: [] });
    }

    const itemsPayload = source.items.map((item) => ({
      list_id: listRow.id,
      name: item.name,
      quantity: item.quantity ?? null,
      note: item.note ?? null,
      checked: false,
      added_by: member.id,
      added_by_name: member.displayName,
    }));

    const { data: insertedItems, error: itemsError } = await supabase
      .from('grocery_items')
      .insert(itemsPayload)
      .select(
        'id, list_id, name, quantity, note, checked, added_by_name, created_at, updated_at'
      );

    if (itemsError) throw new Error(itemsError.message);

    return mapList({
      ...listRow,
      grocery_items: (insertedItems ?? []) as DbItemRow[],
    });
  },

  async deleteList(listId: string): Promise<void> {
    const { error } = await supabase.from('grocery_lists').delete().eq('id', listId);
    if (error) throw new Error(error.message);
  },

  async restoreDeletedList(list: GroceryList, member: FamilyMember): Promise<GroceryList> {
    const { data: createdList, error: listError } = await supabase
      .from('grocery_lists')
      .insert({
        id: list.id,
        name: list.name,
        status: list.status,
        created_by: member.id,
        created_by_name: list.createdByName ?? member.displayName,
        created_at: list.createdAt,
        updated_at: new Date().toISOString(),
        completed_at: list.completedAt ?? null,
      })
      .select('id, name, status, created_by_name, created_at, updated_at, completed_at')
      .single();

    if (listError) throw new Error(listError.message);

    if (list.items.length === 0) {
      return mapList({ ...(createdList as DbListRow), grocery_items: [] });
    }

    const { data: insertedItems, error: itemsError } = await supabase
      .from('grocery_items')
      .insert(
        list.items.map((item) => ({
          id: item.id,
          list_id: list.id,
          name: item.name,
          quantity: item.quantity ?? null,
          note: item.note ?? null,
          checked: item.checked,
          added_by: member.id,
          added_by_name: item.addedByName ?? member.displayName,
          created_at: item.createdAt,
          updated_at: item.updatedAt,
        }))
      )
      .select(
        'id, list_id, name, quantity, note, checked, added_by_name, created_at, updated_at'
      );

    if (itemsError) throw new Error(itemsError.message);

    return mapList({
      ...(createdList as DbListRow),
      grocery_items: (insertedItems ?? []) as DbItemRow[],
    });
  },

  async addItem(
    listId: string,
    payload: { name: string; quantity?: string; note?: string },
    member: FamilyMember
  ): Promise<GroceryItem> {
    const cleanName = payload.name.trim().slice(0, 160);
    if (!cleanName) {
      throw new Error('Item name is required.');
    }

    const cleanQty = payload.quantity?.trim().slice(0, 80) || null;
    const cleanNote = payload.note?.trim().slice(0, 300) || null;

    const { data, error } = await supabase
      .from('grocery_items')
      .insert({
        list_id: listId,
        name: cleanName,
        quantity: cleanQty,
        note: cleanNote,
        checked: false,
        added_by: member.id,
        added_by_name: member.displayName,
      })
      .select(
        'id, list_id, name, quantity, note, checked, added_by_name, created_at, updated_at'
      )
      .single();

    if (error) throw new Error(error.message);

    return mapItem(data as DbItemRow);
  },

  async toggleItem(itemId: string, checked: boolean): Promise<void> {
    const { error } = await supabase
      .from('grocery_items')
      .update({
        checked,
        updated_at: new Date().toISOString(),
      })
      .eq('id', itemId);

    if (error) throw new Error(error.message);
  },

  async updateItem(
    itemId: string,
    updates: { name: string; quantity?: string; note?: string }
  ): Promise<void> {
    const cleanName = updates.name.trim().slice(0, 160);
    if (!cleanName) return;

    const { error } = await supabase
      .from('grocery_items')
      .update({
        name: cleanName,
        quantity: updates.quantity?.trim().slice(0, 80) || null,
        note: updates.note?.trim().slice(0, 300) || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', itemId);

    if (error) throw new Error(error.message);
  },

  async deleteItem(itemId: string): Promise<void> {
    const { error } = await supabase.from('grocery_items').delete().eq('id', itemId);
    if (error) throw new Error(error.message);
  },

  async restoreItem(
    listId: string,
    item: GroceryItem,
    member: FamilyMember
  ): Promise<GroceryItem> {
    const { data, error } = await supabase
      .from('grocery_items')
      .insert({
        id: item.id,
        list_id: listId,
        name: item.name,
        quantity: item.quantity ?? null,
        note: item.note ?? null,
        checked: item.checked,
        added_by: member.id,
        added_by_name: item.addedByName ?? member.displayName,
        created_at: item.createdAt,
        updated_at: new Date().toISOString(),
      })
      .select(
        'id, list_id, name, quantity, note, checked, added_by_name, created_at, updated_at'
      )
      .single();

    if (error) throw new Error(error.message);

    return mapItem(data as DbItemRow);
  },

  subscribeToChanges(onChange: () => void): () => void {
    const channel = supabase
      .channel('family-grocery-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'grocery_lists' },
        () => onChange()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'grocery_items' },
        () => onChange()
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  },
};
