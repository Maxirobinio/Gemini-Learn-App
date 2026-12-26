/**
 * View and hash router for flat root-level ES modules.
 */

import { LEARNING_MODES } from './config.js';
import { store } from './state.js';

const VIEW_META = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Übersicht ohne Beispieldaten – bereit für deine Themen.'
  },
  subjects: {
    title: 'Fächer & Themen',
    subtitle: 'Alle deutschen Schulfächer und Jahrgangsstufen.'
  },
  flashcards: {
    title: 'Karteikarten',
    subtitle: '3D-Drehkarten mit Sprachauswahl.'
  },
  quiz: {
    title: 'MC-Quiz',
    subtitle: 'Multiple-Choice-Fragen und Auswertung.'
  },
  cloze: {
    title: 'Lückentext',
    subtitle: 'Begriffe direkt im Satz ergänzen.'
  },
  freetext: {
    title: 'Freitext-Antworten',
    subtitle: 'Eigene Antworten mit Prüf-Schnittstelle.'
  },
  cheatsheets: {
    title: 'Spickzettel',
    subtitle: 'Strukturierte Zusammenfassungen und Quellen.'
  },
  streaks: {
    title: 'Streaks & Aktivität',
    subtitle: 'Tagesziele, XP, Belohnungen und Stundenplan.'
  },
  settings: {
    title: 'Daten & Einstellungen',
    subtitle: 'Export, Reset, Optik, Profil und Funktionsschalter.'
  }
};

export function normalizeView(viewName) {
  const cleaned = String(viewName || '').replace(/^#/, '').trim().toLowerCase();
  return LEARNING_MODES.includes(cleaned) ? cleaned : 'dashboard';
}

export function navigateTo(viewName, { updateHash = true } = {}) {
  const target = normalizeView(viewName);

  store.update((draft) => {
    draft.ui.activeView = target;
    if (draft.ui.deviceType === 'phone' && draft.ui.sidebarState === 'open') {
      draft.ui.sidebarState = 'collapsed';
    }
  }, 'router:navigate');

  if (updateHash && window.location.hash !== `#${target}`) {
    window.history.replaceState(null, '', `#${target}`);
  }

  return target;
}

export function syncTopbarForView(viewName) {
  const target = normalizeView(viewName);
  const meta = VIEW_META[target] || VIEW_META.dashboard;
  const titleEl = document.getElementById('view-title');
  const subtitleEl = document.getElementById('view-subtitle');

  if (titleEl) titleEl.textContent = meta.title;
  if (subtitleEl) subtitleEl.textContent = meta.subtitle;
}

export function initRouter() {
  const initialView = normalizeView(window.location.hash || 'dashboard');
  navigateTo(initialView, { updateHash: false });
  syncTopbarForView(initialView);

  const onHashChange = () => {
    const view = normalizeView(window.location.hash);
    navigateTo(view, { updateHash: false });
    syncTopbarForView(view);
  };

  window.addEventListener('hashchange', onHashChange);
  return () => window.removeEventListener('hashchange', onHashChange);
}
