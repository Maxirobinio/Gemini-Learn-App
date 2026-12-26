/**
 * Collapsible sidebar and mobile drawer controller.
 */

import { STORAGE_KEYS } from './config.js';
import { store } from './state.js';

function persistSidebarPreference(sidebarState) {
  try {
    if (sidebarState === 'collapsed' || sidebarState === 'expanded') {
      localStorage.setItem(STORAGE_KEYS.SIDEBAR, sidebarState);
    }
  } catch (_err) {
    // Ignore storage errors in restricted contexts.
  }
}

export function applySidebarDom(state) {
  const root = document.documentElement;
  const sidebar = document.getElementById('sidebar');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const backdrop = document.getElementById('sidebar-backdrop');

  const mode = state.ui.sidebarState || 'expanded';
  root.setAttribute('data-sidebar', mode);

  if (sidebar) {
    sidebar.setAttribute('data-state', mode);
  }

  const isExpanded = mode === 'expanded' || mode === 'open';
  if (collapseBtn) {
    collapseBtn.setAttribute('aria-expanded', String(mode === 'expanded'));
  }
  if (menuBtn) {
    menuBtn.setAttribute('aria-expanded', String(mode === 'open'));
  }
  if (backdrop) {
    backdrop.setAttribute('aria-hidden', String(mode !== 'open'));
  }

  // Update active navigation links in sidebar and mobile bottom bar.
  const activeView = state.ui.activeView;
  document.querySelectorAll('[data-nav]').forEach((el) => {
    const navTarget = el.getAttribute('data-nav');
    const isActive = navTarget === activeView;
    el.classList.toggle('is-active', isActive);
    if (el.tagName === 'A') {
      if (isActive) {
        el.setAttribute('aria-current', 'page');
      } else {
        el.removeAttribute('aria-current');
      }
    }
  });

  // Update sidebar badges from real zero-initialized arrays.
  const setText = (id, value) => {
    const node = document.getElementById(id);
    if (node) node.textContent = String(value);
  };

  setText('nav-count-topics', state.topics.length);
  setText('nav-count-flashcards', state.flashcards.length);
  setText('nav-count-quiz', state.quizItems.length);
  setText('nav-count-cloze', state.clozeItems.length);
  setText('nav-count-freetext', state.freetextItems.length);
  setText('nav-count-cheatsheets', state.cheatsheets.length);
  setText('nav-count-streak', state.progress.streakCurrent);
  setText('topbar-streak-value', state.progress.streakCurrent);
}

export function toggleSidebar() {
  const currentState = store.getState();
  const isPhoneOrDrawer = currentState.ui.deviceType === 'phone' || window.innerWidth <= 820;

  let nextState;
  if (isPhoneOrDrawer) {
    nextState = currentState.ui.sidebarState === 'open' ? 'collapsed' : 'open';
  } else {
    nextState = currentState.ui.sidebarState === 'collapsed' ? 'expanded' : 'collapsed';
  }

  store.update((draft) => {
    draft.ui.sidebarState = nextState;
  }, 'sidebar:toggle');

  persistSidebarPreference(nextState);
}

export function closeSidebarDrawer() {
  store.update((draft) => {
    if (draft.ui.sidebarState === 'open') {
      draft.ui.sidebarState = 'collapsed';
    }
  }, 'sidebar:close');
}

export function initSidebar() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SIDEBAR);
    if (saved === 'collapsed' || saved === 'expanded') {
      store.update((draft) => {
        if (draft.ui.deviceType !== 'phone') {
          draft.ui.sidebarState = saved;
        }
      }, 'sidebar:restore');
    }
  } catch (_err) {
    // Ignore storage errors.
  }

  applySidebarDom(store.getState());
  return store.subscribe((snapshot) => applySidebarDom(snapshot));
}
