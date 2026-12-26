/**
 * config.js — Application constants, German school curriculum registry,
 * feature flags (mapped to user checklist), and versioned storage keys.
 * Flat root-level ES module (no bundler required).
 */

export const APP_VERSION = '1.0.0';
export const SCHEMA_VERSION = 1;

export const STORAGE_KEYS = Object.freeze({
  THEME: 'lernos_theme_v1',
  STATE: 'lernos_state_v1',
  SIDEBAR: 'lernos_sidebar_v1',
  DEVICE_OVERRIDE: 'lernos_device_override_v1'
});

/**
 * German school forms & grade levels (Grundschule -> Sek I & II / Abitur).
 * Kept as structured metadata so AI generation and profile selectors stay consistent.
 */
export const GERMAN_SCHOOL_FORMS = Object.freeze([
  { id: 'grundschule', label: 'Grundschule', grades: ['Klasse 1', 'Klasse 2', 'Klasse 3', 'Klasse 4'] },
  { id: 'hauptschule', label: 'Hauptschule', grades: ['Klasse 5', 'Klasse 6', 'Klasse 7', 'Klasse 8', 'Klasse 9', 'Klasse 10'] },
  { id: 'realschule', label: 'Realschule', grades: ['Klasse 5', 'Klasse 6', 'Klasse 7', 'Klasse 8', 'Klasse 9', 'Klasse 10'] },
  { id: 'gymnasium', label: 'Gymnasium', grades: ['Klasse 5', 'Klasse 6', 'Klasse 7', 'Klasse 8', 'Klasse 9', 'Klasse 10', 'EF (Klasse 11)', 'Q1 (Klasse 12)', 'Q2 (Klasse 13 / Abitur)'] },
  { id: 'gesamtschule', label: 'Gesamtschule', grades: ['Klasse 5', 'Klasse 6', 'Klasse 7', 'Klasse 8', 'Klasse 9', 'Klasse 10', 'EF (Klasse 11)', 'Q1 (Klasse 12)', 'Q2 (Klasse 13)'] },
  { id: 'berufskolleg', label: 'Berufskolleg / Fachoberschule', grades: ['Unterstufe', 'Oberstufe', 'Fachabitur', 'Abitur'] }
]);

/**
 * Broad German subject catalog (extensible by user/AI).
 */
export const GERMAN_SUBJECTS = Object.freeze([
  { id: 'math', name: 'Mathematik', category: 'MINT' },
  { id: 'german', name: 'Deutsch', category: 'Sprachen' },
  { id: 'english', name: 'Englisch', category: 'Sprachen' },
  { id: 'latin', name: 'Latein', category: 'Sprachen' },
  { id: 'spanish', name: 'Spanisch', category: 'Sprachen' },
  { id: 'french', name: 'Französisch', category: 'Sprachen' },
  { id: 'biology', name: 'Biologie', category: 'MINT' },
  { id: 'chemistry', name: 'Chemie', category: 'MINT' },
  { id: 'physics', name: 'Physik', category: 'MINT' },
  { id: 'history', name: 'Geschichte', category: 'Gesellschaft' },
  { id: 'geography', name: 'Geografie', category: 'Gesellschaft' },
  { id: 'politics', name: 'Politik / Sozialkunde', category: 'Gesellschaft' },
  { id: 'cs', name: 'Informatik', category: 'MINT' },
  { id: 'art', name: 'Kunst', category: 'Kultur' },
  { id: 'music', name: 'Musik', category: 'Kultur' },
  { id: 'ethics_religion', name: 'Ethik / Religion', category: 'Gesellschaft' }
]);

/**
 * Quizlet-style input language options for flashcards & cloze tests.
 */
export const CARD_LANGUAGES = Object.freeze([
  { code: 'de-DE', label: 'Deutsch' },
  { code: 'en-GB', label: 'Englisch' },
  { code: 'la', label: 'Latein' },
  { code: 'es-ES', label: 'Spanisch' },
  { code: 'fr-FR', label: 'Französisch' },
  { code: 'it-IT', label: 'Italienisch' },
  { code: 'pt-PT', label: 'Portugiesisch' }
]);

/**
 * Feature toggles aligned with the user's checklist so modules can show/hide
 * sections cleanly without deleting underlying state.
 */
export const DEFAULT_FEATURE_FLAGS = Object.freeze({
  aiGenerator: true,
  authSync: true,
  smoothAnimations: true,
  dailyGoalsRewards: true,
  exportProgress: true,
  appearanceCustomize: true,
  subjectScores: true,
  profileAvatar: true,
  flashcardLibrary: true,
  cardLanguageSelect: true,
  mascot: true,
  multiModalExplanations: true,
  trustedSources: true,
  xpTasksExams: true,
  timetableUntisHook: true,
  streakRewards: true
});

export const LEARNING_MODES = Object.freeze([
  'dashboard',
  'subjects',
  'flashcards',
  'quiz',
  'cloze',
  'freetext',
  'cheatsheets',
  'streaks',
  'settings'
]);
