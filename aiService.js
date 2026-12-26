/**
 * Provider-agnostic AI adapter contract.
 * No API keys or mock study content are stored here.
 */

export function createTopicDraft({ subjectId, gradeLevel, schoolForm = '', topic, modes = [] }) {
  const cleanTopic = String(topic || '').trim();
  const id = `topic_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    subjectId: subjectId || 'general',
    schoolForm,
    gradeLevel: gradeLevel || '',
    title: cleanTopic || 'Neues Thema',
    modes: Array.isArray(modes) ? modes : [],
    source: 'local-adapter',
    createdAt: new Date().toISOString()
  };
}

export async function generateCurriculumWithAI(requestPayload, providerHandler = null) {
  if (typeof providerHandler === 'function') {
    return providerHandler(requestPayload);
  }

  // Fallback until a real backend or AI provider is wired in.
  return {
    status: 'scaffold-only',
    topic: createTopicDraft(requestPayload),
    flashcards: [],
    quizItems: [],
    clozeItems: [],
    freetextItems: [],
    cheatsheets: [],
    sources: []
  };
}
