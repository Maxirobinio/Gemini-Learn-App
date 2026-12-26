/**
 * app.js — Application entry point for flat root-level ES modules.
 * Wires initialization, theme persistence, device controller, router,
 * sidebar, modals, event delegation, and export/reset hooks.
 */

import { GERMAN_SCHOOL_FORMS, GERMAN_SUBJECTS, STORAGE_KEYS } from './config.js';
import { store } from './state.js';
import { initDeviceController } from './device.js';
import { generateCurriculumWithAI } from './aiService.js';
import { authService } from './authService.js';
import { initRouter, navigateTo, syncTopbarForView } from './router.js';
import { applySidebarDom, closeSidebarDrawer, initSidebar, toggleSidebar } from './sidebar.js';
import { renderActiveView } from './modes.js';

function showToast(message, variant = 'info') {
  const region = document.getElementById('toast-region');
  if (!region) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${variant}`;
  toast.textContent = message;
  region.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 3200);
}

function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', normalized);

  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', normalized === 'light' ? '#F4F6F5' : '#0B0D0F');
  }

  const label = document.getElementById('theme-toggle-label');
  if (label) {
    label.textContent = normalized === 'light' ? 'Dark Mode' : 'Light Mode';
  }

  try {
    localStorage.setItem(STORAGE_KEYS.THEME, normalized);
  } catch (_err) {
    // Ignore restricted storage.
  }

  store.update((draft) => {
    draft.appearance.theme = normalized;
  }, 'theme:apply');
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

function populateAiModalSelects() {
  const subjectSelect = document.getElementById('ai-subject');
  const gradeSelect = document.getElementById('ai-grade');

  if (subjectSelect && subjectSelect.options.length === 0) {
    subjectSelect.innerHTML = GERMAN_SUBJECTS.map(
      (s) => `<option value="${s.id}">${s.name}</option>`
    ).join('');
  }

  if (gradeSelect && gradeSelect.options.length === 0) {
    const allGrades = [];
    for (const form of GERMAN_SCHOOL_FORMS) {
      for (const grade of form.grades) {
        const label = `${form.label} – ${grade}`;
        allGrades.push(`<option value="${label}">${label}</option>`);
      }
    }
    gradeSelect.innerHTML = allGrades.join('');
  }
}

function openModal(backdropId) {
  const backdrop = document.getElementById(backdropId);
  if (!backdrop) return;
  if (backdropId === 'ai-modal-backdrop') {
    populateAiModalSelects();
  }
  backdrop.hidden = false;
}

function closeAllModals() {
  ['ai-modal-backdrop', 'auth-modal-backdrop'].forEach((id) => {
    const backdrop = document.getElementById(id);
    if (backdrop) backdrop.hidden = true;
  });
}

function syncAccountSlot(state) {
  const slot = document.getElementById('account-slot');
  const nameEl = document.getElementById('account-name');
  const statusEl = document.getElementById('account-sync-status');

  if (slot) slot.setAttribute('data-auth-state', state.auth.status || 'guest');
  if (nameEl) nameEl.textContent = state.auth.displayName || 'Lokaler Gast';
  if (statusEl) {
    statusEl.textContent =
      state.auth.status === 'authenticated' ? 'Konto bereit' : 'Nur lokal gespeichert';
  }
}

function exportProgressFile() {
  const json = store.exportProgressJson();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `lernos-fortschritt-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Fortschritt als JSON exportiert.', 'success');
}

function handleAction(action, triggerEl) {
  switch (action) {
    case 'toggle-sidebar':
      toggleSidebar();
      break;
    case 'close-sidebar':
      closeSidebarDrawer();
      break;
    case 'toggle-theme':
      toggleTheme();
      break;
    case 'open-ai-generator':
      closeSidebarDrawer();
      openModal('ai-modal-backdrop');
      break;
    case 'open-auth-modal':
      openModal('auth-modal-backdrop');
      break;
    case 'close-modal':
      closeAllModals();
      break;
    case 'export-progress':
      exportProgressFile();
      break;
    case 'reset-progress':
      store.resetAllData();
      showToast('Alle lokalen Daten wurden zurückgesetzt.', 'danger');
      break;
    default:
      if (triggerEl && triggerEl.dataset.nav) {
        const view = navigateTo(triggerEl.dataset.nav);
        syncTopbarForView(view);
      }
      break;
  }
}

function bindEvents() {
  document.addEventListener('click', (event) => {
    const navEl = event.target.closest('[data-nav]');
    if (navEl && navEl.tagName === 'A') {
      event.preventDefault();
      const targetView = navEl.getAttribute('data-nav');
      const view = navigateTo(targetView);
      syncTopbarForView(view);
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.getAttribute('data-action');
      if (action === 'close-modal' || action === 'close-sidebar') {
        if (event.target !== actionEl && actionEl.classList.contains('modal-backdrop')) {
          return;
        }
      }
      handleAction(action, actionEl);
      return;
    }

    // 3D flashcard flip toggle
    const cardEl = event.target.closest('.flashcard');
    if (cardEl) {
      cardEl.classList.toggle('is-flipped');
    }
  });

  // Keyboard support for flipping flashcards and closing modals with Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllModals();
      closeSidebarDrawer();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const cardEl = event.target.closest?.('.flashcard');
      if (cardEl) {
        event.preventDefault();
        cardEl.classList.toggle('is-flipped');
      }
    }
  });

  // AI topic generator form submit (no API key required)
  const aiForm = document.getElementById('ai-generator-form');
  if (aiForm) {
    aiForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(aiForm);
      const subjectId = String(formData.get('subject') || 'math');
      const gradeLevel = String(formData.get('grade') || '');
      const topicText = String(formData.get('topic') || '').trim();
      const modes = formData.getAll('modes').map(String);

      if (!topicText) {
        showToast('Bitte gib zuerst ein Thema ein.', 'danger');
        return;
      }

      const result = await generateCurriculumWithAI({
        subjectId,
        gradeLevel,
        topic: topicText,
        modes
      });

      store.update((draft) => {
        if (!draft.subjects.includes(subjectId)) {
          draft.subjects.push(subjectId);
        }
        draft.topics.push(result.topic);
      }, 'ai:topic-created');

      aiForm.reset();
      closeAllModals();
      showToast(`Thema „${result.topic.title}“ angelegt.`, 'ai');
    });
  }

  // Delegated changes for settings & flashcard language selectors
  document.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.id === 'card-lang-front') {
      store.update((draft) => {
        draft.ui.selectedCardLangFront = target.value;
      }, 'flashcards:lang-front');
    } else if (target.id === 'card-lang-back') {
      store.update((draft) => {
        draft.ui.selectedCardLangBack = target.value;
      }, 'flashcards:lang-back');
    } else if (target.id === 'settings-school-form') {
      store.update((draft) => {
        draft.profile.schoolForm = target.value;
      }, 'settings:school-form');
    } else if (target.id === 'settings-grade') {
      store.update((draft) => {
        draft.profile.gradeLevel = target.value;
      }, 'settings:grade');
    } else if (target.id === 'settings-mascot') {
      store.update((draft) => {
        draft.profile.mascotName = target.value;
      }, 'settings:mascot');
    } else if (target.id === 'settings-daily-goal') {
      const parsed = Math.max(0, Number.parseInt(target.value, 10) || 0);
      store.update((draft) => {
        draft.profile.dailyGoalXp = parsed;
      }, 'settings:daily-goal');
    } else if (target.dataset.featureKey) {
      const key = target.dataset.featureKey;
      store.update((draft) => {
        draft.features[key] = Boolean(target.checked);
      }, 'settings:feature-toggle');
    }
  });
}

function bootstrap() {
  const savedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME);
    } catch (_err) {
      return null;
    }
  })();

  applyTheme(savedTheme || store.getState().appearance.theme || 'dark');
  initDeviceController();
  initSidebar();
  initRouter();
  bindEvents();

  const renderAll = (snapshot) => {
    applySidebarDom(snapshot);
    syncTopbarForView(snapshot.ui.activeView);
    syncAccountSlot(snapshot);
    renderActiveView(snapshot);
  };

  renderAll(store.getState());
  store.subscribe(renderAll);

  // Expose minimal read-only debug hook for future backend wiring
  window.LernOS = Object.freeze({
    version: store.getState().meta.appVersion,
    auth: authService,
    exportJson: () => store.exportProgressJson()
  });
}

bootstrap();
