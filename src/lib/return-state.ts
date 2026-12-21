/** Session state used to return guests to where they were. */

const RETURN_KEY = "pashtun:return-to-dish";
const MENU_KEY = "pashtun:menu-view";
const MAX_AGE_MS = 30 * 60 * 1000;

export interface MenuViewState {
  query: string;
  dietary: string[];
  activeDish: string | null;
  scrollY: number;
}

function read<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; value: T };
    if (Date.now() - parsed.at > MAX_AGE_MS) return null;
    return parsed.value;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), value }));
  } catch {
    /* storage unavailable: returning still works via the URL */
  }
}

export const rememberReturnDish = (dishId: string) => write(RETURN_KEY, dishId);
export const peekReturnDish = () => read<string>(RETURN_KEY);
export function takeReturnDish() {
  const value = read<string>(RETURN_KEY);
  try {
    sessionStorage.removeItem(RETURN_KEY);
  } catch {
    /* ignore */
  }
  return value;
}

export const saveMenuView = (state: MenuViewState) => write(MENU_KEY, state);
export const loadMenuView = () => read<MenuViewState>(MENU_KEY);
