import { GroceryList } from '../types/grocery';
import { createId } from '../utils/formatters';

const STORAGE_KEY = 'my_grocery_list.lists.v1';
const INITIALIZED_KEY = 'my_grocery_list.initialized.v1';

function buildStarterLists(): GroceryList[] {
  const now = Date.now();
  const threeDaysAgo = new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString();
  const fiveDaysAgo = new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString();
  const today = new Date(now).toISOString();

  return [
    {
      id: createId('list'),
      name: 'Weekly Groceries',
      status: 'active',
      createdAt: today,
      updatedAt: today,
      items: [
        {
          id: createId('item'),
          name: 'Whole Milk',
          quantity: '2 bottles',
          note: 'Organic glass bottle if available',
          checked: false,
          createdAt: today,
          updatedAt: today,
        },
        {
          id: createId('item'),
          name: 'Free-Range Eggs',
          quantity: '12 pieces',
          checked: false,
          createdAt: today,
          updatedAt: today,
        },
        {
          id: createId('item'),
          name: 'Coffee Beans',
          quantity: '1 bag',
          note: 'Buy the dark roast brand',
          checked: false,
          createdAt: today,
          updatedAt: today,
        },
        {
          id: createId('item'),
          name: 'Sourdough Bread',
          quantity: '2 packs',
          checked: true,
          createdAt: today,
          updatedAt: today,
        },
        {
          id: createId('item'),
          name: 'Honeycrisp Apples',
          quantity: '1 kg',
          note: 'Pick firm ones from the produce bin',
          checked: true,
          createdAt: today,
          updatedAt: today,
        },
      ],
    },
    {
      id: createId('list'),
      name: 'Kitchen Essentials',
      status: 'completed',
      createdAt: fiveDaysAgo,
      updatedAt: threeDaysAgo,
      completedAt: threeDaysAgo,
      items: [
        {
          id: createId('item'),
          name: 'Extra Virgin Olive Oil',
          quantity: '1 bottle',
          note: 'Cold-pressed for salads',
          checked: true,
          createdAt: fiveDaysAgo,
          updatedAt: threeDaysAgo,
        },
        {
          id: createId('item'),
          name: 'Sea Salt Flakes',
          quantity: '1 box',
          checked: true,
          createdAt: fiveDaysAgo,
          updatedAt: threeDaysAgo,
        },
        {
          id: createId('item'),
          name: 'Dish Soap',
          quantity: '2 bottles',
          note: 'Unscented or lemon verbena',
          checked: true,
          createdAt: fiveDaysAgo,
          updatedAt: threeDaysAgo,
        },
      ],
    },
  ];
}

export interface GroceryStorageAdapter {
  loadLists(): GroceryList[];
  saveLists(lists: GroceryList[]): void;
}

class LocalGroceryStorage implements GroceryStorageAdapter {
  loadLists(): GroceryList[] {
    try {
      const initialized = window.localStorage.getItem(INITIALIZED_KEY);
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (!initialized && raw === null) {
        const starter = buildStarterLists();
        this.saveLists(starter);
        window.localStorage.setItem(INITIALIZED_KEY, 'true');
        return starter;
      }

      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed;
    } catch {
      return [];
    }
  }

  saveLists(lists: GroceryList[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
      window.localStorage.setItem(INITIALIZED_KEY, 'true');
    } catch {
      // Storage quota or private browsing fallback
    }
  }
}

export const groceryStorage: GroceryStorageAdapter = new LocalGroceryStorage();
