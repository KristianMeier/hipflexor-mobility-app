import * as SecureStore from 'expo-secure-store';

/** A personal app: one fixed demo login, checked on the phone. There is no server. */
export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = 'demo';

const KEY = 'logged-in';

export function checkCredentials(username: string, password: string): boolean {
  return username.trim().toLowerCase() === DEMO_USERNAME && password === DEMO_PASSWORD;
}

export async function isLoggedIn(): Promise<boolean> {
  return (await SecureStore.getItemAsync(KEY)) === '1';
}

export async function setLoggedIn(value: boolean): Promise<void> {
  if (value) await SecureStore.setItemAsync(KEY, '1');
  else await SecureStore.deleteItemAsync(KEY);
}
