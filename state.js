/**
 * state.js — Centralized reactive-style state store with ZERO dummy learning data.
 * Persists only real user-created state under a versioned schema in localStorage.
 */

import { APP_VERSION, DEFAULT_FEATURE_FLAGS, SCHEMA_VERSION, STORAGE_KEYS } from './config.js';

/**
 * Creates a clean, zero-initialized state object.
 * Every counter, streak, deck, subject, topic, cheat sheet, and score starts empty/zero.
 */
export function createInitialState() {
  return {
    meta: {
      appVersion: APP_VERSION,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: null
    },
    profile: {
      schoolForm: '',
      gradeLevel: '',
      avatarDataUrl: null,
      mascotName: '',
      dailyGoalXp: 0,
      dailyEarnedXp: 0
    },
    auth: {
      status: 'guest', // 'guest' | 'authenticated'
      userId: null,
      displayName: 'Lokaler Gast',
      lastSyncedAt: null
    },
    appearance: {
      theme: 'dark', // 'dark' | 'light'
      cardRadius: 'md', // 'sm' | 'md' | 'lg'
      accentPreset: 'emerald-cyan' // 'emerald-cyan' | 'mint-slate'
    },
    features: { ...DEFAULT_FEATURE_FLAGS },
    // Zero-initialized collections
    subjects: [],
    topics: [],
    flashcards: [],
    quizItems: [],
    clozeItems: [],
    freetextItems: [],
    cheatsheets: [],
    timetable: {
      provider: 'none', // 'none' | 'manual' | 'untis_stub'
      entries: []
    },
    tasksAndExams: [],
    progress: {
      streakCurrent: 0,
      streakBest: 0,
      lastActiveDate: null,
      xpTotal: 0,
      level: 1,
      answeredCount: 0,
      correctCount: 0,
      rewardsUnlocked: [],
      subjectGoals: {} // { [subjectId]: { targetXp: number, currentXp: number } }
    },
    ui: {
      activeView: 'dashboard',
      sidebarState: 'expanded', // 'expanded' | 'collapsed' | 'open'
      deviceType: 'desktop', // 'phone' | 'tablet' | 'desktop'
      orientation: 'landscape', // 'portrait' | 'landscape'
      selectedCardLangFront: 'de-DE',
      selectedCardLangBack: 'en-GB'
    }
  };
}

function deepClone(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

function migrateState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;

  const incomingVersion = Number(raw?.meta?.schemaVersion ?? 0);
  if (incomingVersion > SCHEMA_VERSION) {
    // Future schema guard: preserve safe base to prevent crashes.
    return base;
  }

  return {
    ...base,
    ...raw,
    meta: {
      ...base.meta,
      ...(raw.meta || {}),
      appVersion: APP_VERSION,
      schemaVersion: SCHEMA_VERSION
    },
    profile: { ...base.profile, ...(raw.profile || {}) },
    auth: { ...base.auth, ...(raw.auth || {}) },
    appearance: { ...base.appearance, ...(raw.appearance || {}) },
    features: { ...base.features, ...(raw.features || {}) },
    timetable: { ...base.timetable, ...(raw.timetable || {}) },
    progress: {
      ...base.progress,
      ...(raw.progress || {}),
      subjectGoals: { ...base.progress.subjectGoals, ...(raw.progress?.subjectGoals || {}) }
    },
    ui: { ...base.ui, ...(raw.ui || {}) },
    subjects: Array.isArray(raw.subjects) ? raw.subjects : [],
    topics: Array.isArray(raw.topics) ? raw.topics : [],
    flashcards: Array.isArray(raw.flashcards) ? raw.flashcards : [],
    quizItems: Array.isArray(raw.quizItems) ? raw.quizItems : [],
    clozeItems: Array.isArray(raw.clozeItems) ? raw.clozeItems : [],
    freetextItems: Array.isArray(raw.freetextItems) ? raw.freetextItems : [],
    cheatsheets: Array.isArray(raw.cheatsheets) ? raw.cheatsheets : [],
    tasksAndExams: Array.isArray(raw.tasksAndExams) ? raw.tasksAndExams : []
  };
}

class StateStore {
  constructor() {
    this._state = this._loadFromStorage();
    this._listeners = new Set();
  }

  _loadFromStorage() {
    try {
      const rawText = localStorage.getItem(STORAGE_KEYS.STATE);
      if (!rawText) return createInitialState();
      return migrateState(JSON.parse(rawText));
    } catch (_err) {
      return createInitialState();
    }
  }

  _persistToStorage() {
    try {
      this._state.meta.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(this._state));
    } catch (_err) {
      // Storage quota or private mode restrictions should not break runtime.
    }
  }

  getState() {
    return deepClone(this._state);
  }

  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _emit(actionName) {
    const snapshot = this.getState();
    for (const listener of this._listeners) {
      listener(snapshot, actionName);
    }
  }

  /**
   * Applies a pure or controlled mutation function to a draft copy,
   * persists to localStorage, and notifies subscribers.
   */
  update(updater, actionName = 'state:update') {
    const draft = deepClone(this._state);
    updater(draft);
    this._state = migrateState(draft);
    this._persistToStorage();
    this._emit(actionName);
  }

  exportProgressJson() {
    return JSON.stringify(this.getState(), null, 2);
  }

  resetAllData() {
    this._state = createInitialState();
    try {
      localStorage.removeItem(STORAGE_KEYS.STATE);
    } catch (_err) {
      // Ignore storage errors on reset.
    }
    this._emit('state:reset');
  }
}

export const store = new StateStore();
