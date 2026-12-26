/**
 * View and learning-mode scaffolds.
 * Zero dummy learning data: every empty view offers a clear action to create content.
 */

import { CARD_LANGUAGES, GERMAN_SCHOOL_FORMS, GERMAN_SUBJECTS } from './config.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderEmptyState({ title, text, ctaLabel, ctaAction = 'open-ai-generator', isAi = true }) {
  return `
    <div class="empty-state card">
      <div class="empty-state__icon ${isAi ? 'empty-state__icon--ai' : ''}" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" />
        </svg>
      </div>
      <h2 class="empty-state__title">${escapeHtml(title)}</h2>
      <p class="empty-state__text">${escapeHtml(text)}</p>
      <div class="empty-state__actions">
        <button type="button" class="btn ${isAi ? 'btn--ai' : 'btn--primary'}" data-action="${escapeHtml(ctaAction)}">
          ${escapeHtml(ctaLabel)}
        </button>
      </div>
    </div>
  `;
}

function renderDashboard(state) {
  const totalItems =
    state.flashcards.length +
    state.quizItems.length +
    state.clozeItems.length +
    state.freetextItems.length;

  const accuracy =
    state.progress.answeredCount > 0
      ? Math.round((state.progress.correctCount / state.progress.answeredCount) * 100)
      : 0;

  const mascotLabel = state.features.mascot
    ? state.profile.mascotName || 'Kein Maskottchen-Name gesetzt'
    : 'Ausgeblendet';

  const goalText = state.features.dailyGoalsRewards
    ? `${state.progress.dailyEarnedXp} / ${state.profile.dailyGoalXp} XP`
    : 'Ausgeblendet';

  return `
    <div class="kpi-grid">
      <article class="card kpi-card">
        <div class="kpi-card__label">Aktueller Streak</div>
        <div class="kpi-card__value">${state.progress.streakCurrent} <span class="kpi-card__unit">Tage</span></div>
        <div class="kpi-card__meta">Bestwert: ${state.progress.streakBest} Tage</div>
      </article>
      <article class="card kpi-card">
        <div class="kpi-card__label">Themen &amp; Fächer</div>
        <div class="kpi-card__value">${state.topics.length}</div>
        <div class="kpi-card__meta">${state.subjects.length} Fächer aktiv</div>
      </article>
      <article class="card kpi-card">
        <div class="kpi-card__label">Lerninhalte</div>
        <div class="kpi-card__value">${totalItems}</div>
        <div class="kpi-card__meta">XP gesamt: ${state.progress.xpTotal} (Lv. ${state.progress.level})</div>
      </article>
      <article class="card kpi-card">
        <div class="kpi-card__label">Genauigkeit</div>
        <div class="kpi-card__value">${accuracy}<span class="kpi-card__unit">%</span></div>
        <div class="kpi-card__meta">Tagesziel: ${escapeHtml(goalText)} · ${escapeHtml(mascotLabel)}</div>
      </article>
    </div>

    ${
      state.topics.length === 0
        ? renderEmptyState({
            title: 'Dein Lernraum ist leer und bereit',
            text: 'Keine Demo-Daten geladen. Generiere ein Thema für ein deutsches Schulfach und eine Jahrgangsstufe oder öffne die Einstellungen.',
            ctaLabel: 'KI-Thema generieren'
          })
        : `
          <div class="grid-auto">
            ${state.topics
              .map(
                (topic) => `
                  <article class="card card--interactive" style="padding: var(--space-5);">
                    <span class="badge badge--ai">${escapeHtml(topic.gradeLevel || 'Stufe offen')}</span>
                    <h2 style="margin-top: var(--space-2); font-size: var(--text-lg);">${escapeHtml(topic.title)}</h2>
                    <p style="margin-top: var(--space-1); color: var(--text-secondary); font-size: var(--text-sm);">
                      Fach-ID: ${escapeHtml(topic.subjectId)}
                    </p>
                  </article>
                `
              )
              .join('')}
          </div>
        `
    }
  `;
}

function renderSubjects(state) {
  const cards = GERMAN_SUBJECTS.map((subj) => {
    const goal = state.progress.subjectGoals?.[subj.id] || { currentXp: 0, targetXp: 0 };
    return `
      <article class="card" style="padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-2);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="badge badge--neutral">${escapeHtml(subj.category)}</span>
          ${state.features.subjectScores ? `<span class="pill pill--accent">${goal.currentXp} / ${goal.targetXp} XP</span>` : ''}
        </div>
        <h2 style="font-size: var(--text-base);">${escapeHtml(subj.name)}</h2>
      </article>
    `;
  }).join('');

  return `<div class="grid-auto">${cards}</div>`;
}

function renderFlashcards(state) {
  const langOptions = CARD_LANGUAGES.map(
    (l) => `<option value="${escapeHtml(l.code)}">${escapeHtml(l.label)}</option>`
  ).join('');

  const langBar = state.features.cardLanguageSelect
    ? `
      <div class="card" style="padding: var(--space-4); display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center;">
        <span class="badge badge--neutral">Sprachauswahl (Quizlet-Stil)</span>
        <label style="font-size: var(--text-xs); color: var(--text-secondary);">
          Vorderseite:
          <select id="card-lang-front" style="margin-left: 6px; min-height: 36px;">${langOptions}</select>
        </label>
        <label style="font-size: var(--text-xs); color: var(--text-secondary);">
          Rückseite:
          <select id="card-lang-back" style="margin-left: 6px; min-height: 36px;">${langOptions}</select>
        </label>
      </div>
    `
    : '';

  if (state.flashcards.length === 0) {
    return `
      ${langBar}
      <div class="flashcard-stage">
        <div class="flashcard" id="demo-flashcard-scaffold" role="button" tabindex="0" aria-label="Karteikarten-Vorschau drehen">
          <div class="flashcard__face">
            <span class="badge badge--neutral">Bibliothek leer · Vorderseite</span>
            <div style="text-align: center;">
              <p style="font-size: var(--text-lg); font-weight: 700;">Noch keine Karteikarten angelegt</p>
              <p style="margin-top: var(--space-2); color: var(--text-secondary); font-size: var(--text-sm);">
                Tippe zum Testen der 3D-Drehung oder generiere ein Thema.
              </p>
            </div>
            <span style="font-size: var(--text-xs); color: var(--text-muted);">Klicken zum Umdrehen</span>
          </div>
          <div class="flashcard__face flashcard__face--back">
            <span class="badge badge--accent">Rückseite · Erklärungs-Hook</span>
            <div style="text-align: center;">
              <p style="font-size: var(--text-sm); color: var(--text-secondary);">
                Audio-, Bild-, Schrift- und Lehrlingserklärungen werden hier eingeblendet, sobald Karten existieren.
              </p>
            </div>
            <button type="button" class="btn btn--ai" data-action="open-ai-generator">Thema generieren</button>
          </div>
        </div>
      </div>
    `;
  }

  const card = state.flashcards[0];
  return `
    ${langBar}
    <div class="flashcard-stage">
      <div class="flashcard" id="active-flashcard" role="button" tabindex="0">
        <div class="flashcard__face">
          <span class="badge badge--neutral">Karte 1 / ${state.flashcards.length}</span>
          <p style="font-size: var(--text-xl); font-weight: 700; text-align: center;">${escapeHtml(card.front)}</p>
          <span style="font-size: var(--text-xs); color: var(--text-muted);">Klicken zum Umdrehen</span>
        </div>
        <div class="flashcard__face flashcard__face--back">
          <span class="badge badge--accent">Antwort</span>
          <p style="font-size: var(--text-lg); text-align: center;">${escapeHtml(card.back)}</p>
          <span style="font-size: var(--text-xs); color: var(--text-muted);">Klicken für Vorderseite</span>
        </div>
      </div>
    </div>
  `;
}

function renderQuiz(state) {
  if (state.quizItems.length === 0) {
    return renderEmptyState({
      title: 'Keine MC-Quiz-Fragen vorhanden',
      text: 'Erstelle ein Thema über den KI-Generator, um Multiple-Choice-Fragen mit Auswertung zu füllen.',
      ctaLabel: 'Quiz-Thema anlegen'
    });
  }
  return `<div class="card" style="padding: var(--space-5);">${state.quizItems.length} Quiz-Fragen bereit.</div>`;
}

function renderCloze(state) {
  if (state.clozeItems.length === 0) {
    return renderEmptyState({
      title: 'Keine Lückentexte vorhanden',
      text: 'Lückentext-Aufgaben starten leer, bis du ein Thema anlegst.',
      ctaLabel: 'Lückentext-Thema anlegen'
    });
  }
  return `<div class="card" style="padding: var(--space-5);">${state.clozeItems.length} Lückentexte bereit.</div>`;
}

function renderFreetext(state) {
  if (state.freetextItems.length === 0) {
    return renderEmptyState({
      title: 'Keine Freitext-Aufgaben vorhanden',
      text: 'Freitext-Antworten mit Prüf-Schnittstelle erscheinen hier, sobald Inhalte angelegt sind.',
      ctaLabel: 'Freitext-Thema anlegen'
    });
  }
  return `<div class="card" style="padding: var(--space-5);">${state.freetextItems.length} Freitext-Aufgaben bereit.</div>`;
}

function renderCheatsheets(state) {
  if (state.cheatsheets.length === 0) {
    return renderEmptyState({
      title: 'Noch keine Spickzettel erstellt',
      text: 'Spickzettel fassen Kernbegriffe, Formeln und hochangesehene Quellen (Studien, Hochschulen, Labore) übersichtlich zusammen.',
      ctaLabel: 'Spickzettel generieren'
    });
  }
  return `<div class="card" style="padding: var(--space-5);">${state.cheatsheets.length} Spickzettel bereit.</div>`;
}

function renderStreaks(state) {
  const pct =
    state.profile.dailyGoalXp > 0
      ? Math.min(100, Math.round((state.progress.dailyEarnedXp / state.profile.dailyGoalXp) * 100))
      : 0;

  return `
    <div class="card" style="padding: var(--space-5); display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="font-size: var(--text-lg);">Tagesziel &amp; Streak-Belohnungen</h2>
        <span class="pill pill--accent">${state.progress.streakCurrent} Tage Streak</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${pct}%;"></div>
      </div>
      <p style="font-size: var(--text-sm); color: var(--text-secondary);">
        XP heute: ${state.progress.dailyEarnedXp} / ${state.profile.dailyGoalXp} · Aufgaben &amp; Klassenarbeiten: ${state.tasksAndExams.length} · Stundenplan-Quelle: ${escapeHtml(state.timetable.provider)}
      </p>
    </div>
  `;
}

function renderSettings(state) {
  const schoolFormOptions = GERMAN_SCHOOL_FORMS.map(
    (f) => `<option value="${escapeHtml(f.id)}" ${state.profile.schoolForm === f.id ? 'selected' : ''}>${escapeHtml(f.label)}</option>`
  ).join('');

  const featureRows = Object.entries(state.features)
    .map(
      ([key, enabled]) => `
        <label class="chip-check">
          <input type="checkbox" data-feature-key="${escapeHtml(key)}" ${enabled ? 'checked' : ''} />
          <span>${escapeHtml(key)}</span>
        </label>
      `
    )
    .join('');

  return `
    <div class="card" style="padding: var(--space-5); display: flex; flex-direction: column; gap: var(--space-4);">
      <h2 style="font-size: var(--text-lg);">Schulform, Klasse &amp; Maskottchen</h2>
      <div class="form-grid">
        <div class="form-field">
          <label for="settings-school-form">Schulform</label>
          <select id="settings-school-form">
            <option value="">Bitte wählen</option>
            ${schoolFormOptions}
          </select>
        </div>
        <div class="form-field">
          <label for="settings-grade">Klasse / Stufe</label>
          <input id="settings-grade" type="text" value="${escapeHtml(state.profile.gradeLevel)}" placeholder="z. B. Klasse 10 oder Q2" />
        </div>
        <div class="form-field">
          <label for="settings-mascot">Maskottchen-Name</label>
          <input id="settings-mascot" type="text" value="${escapeHtml(state.profile.mascotName)}" placeholder="Name für dein Maskottchen" />
        </div>
        <div class="form-field">
          <label for="settings-daily-goal">Tagesziel (XP)</label>
          <input id="settings-daily-goal" type="text" value="${state.profile.dailyGoalXp}" placeholder="0" />
        </div>
      </div>

      <h3 style="font-size: var(--text-base); margin-top: var(--space-2);">Funktionen ein- / ausblenden</h3>
      <div class="chip-group">${featureRows}</div>

      <div style="display: flex; flex-wrap: wrap; gap: var(--space-3); margin-top: var(--space-2);">
        <button type="button" class="btn btn--secondary" data-action="export-progress">Fortschritt exportieren (JSON)</button>
        <button type="button" class="btn btn--danger" data-action="reset-progress">Alle Daten zurücksetzen</button>
      </div>
    </div>
  `;
}

export function renderActiveView(state) {
  const main = document.getElementById('main-content');
  if (!main) return;

  const view = state.ui.activeView || 'dashboard';
  let html = '';

  switch (view) {
    case 'subjects':
      html = renderSubjects(state);
      break;
    case 'flashcards':
      html = renderFlashcards(state);
      break;
    case 'quiz':
      html = renderQuiz(state);
      break;
    case 'cloze':
      html = renderCloze(state);
      break;
    case 'freetext':
      html = renderFreetext(state);
      break;
    case 'cheatsheets':
      html = renderCheatsheets(state);
      break;
    case 'streaks':
      html = renderStreaks(state);
      break;
    case 'settings':
      html = renderSettings(state);
      break;
    case 'dashboard':
    default:
      html = renderDashboard(state);
      break;
  }

  main.innerHTML = `<section class="view is-active" data-view="${escapeHtml(view)}">${html}</section>`;

  const frontSelect = document.getElementById('card-lang-front');
  const backSelect = document.getElementById('card-lang-back');
  if (frontSelect) frontSelect.value = state.ui.selectedCardLangFront || 'de-DE';
  if (backSelect) backSelect.value = state.ui.selectedCardLangBack || 'en-GB';
}
