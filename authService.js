/**
 * Auth and sync boundary for a future backend.
 * Keeps local guest mode working until a server adapter is plugged in.
 */

import { store } from './state.js';

export const authService = {
  getSession() {
    return store.getState().auth;
  },

  async signInStub(displayName = 'Lokaler Gast') {
    const cleanName = String(displayName || '').trim() || 'Lokaler Gast';
    store.update((draft) => {
      draft.auth.status = 'authenticated';
      draft.auth.displayName = cleanName;
      draft.auth.userId = draft.auth.userId || 'local-user';
      draft.auth.lastSyncedAt = new Date().toISOString();
    }, 'auth:signin-stub');
    return this.getSession();
  },

  async signOut() {
    store.update((draft) => {
      draft.auth.status = 'guest';
      draft.auth.userId = null;
      draft.auth.displayName = 'Lokaler Gast';
    }, 'auth:signout');
    return this.getSession();
  },

  async syncNow(syncHandler = null) {
    if (typeof syncHandler === 'function') {
      await syncHandler(store.getState());
    }
    store.update((draft) => {
      draft.auth.lastSyncedAt = new Date().toISOString();
    }, 'auth:sync');
    return this.getSession();
  }
};
