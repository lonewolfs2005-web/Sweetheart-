// Offline, rule-based feedback for psych-test practice (WAT / SRT / TAT / SD).
// This always works without a network. The server-side AI coach (if enabled)
// gives richer feedback; this is the fallback and the first pass.

const NEGATIVE = ['hate', 'kill', 'die', 'death', 'useless', 'hopeless', 'cannot', "can't", 'never', 'nobody', 'worst', 'afraid', 'scared', 'revenge', 'cry', 'suicide', 'lonely', 'jealous', 'cheat', 'blame'];
const PREACHY = ['should', 'must', 'ought', 'one should', 'we should', 'never do', 'always do'];
const ACTION = ['help', 'helped', 'took', 'organised', 'organized', 'called', 'informed', 'rushed', 'arranged', 'gave', 'led', 'planned', 'reported', 'carried', 'started', 'collected', 'convinced', 'administered', 'applied', 'contacted', 'went', 'stopped', 'rescued', 'shifted', 'requested', 'prepared', 'trained', 'motivated', 'built', 'fixed', 'repaired', 'explained', 'divided', 'ensured', 'completed', 'reached', 'solved'];
const OUTCOME = ['and', 'so', 'thus', 'resulting', 'finally', 'successfully', 'reached', 'saved', 'recovered', 'completed', 'solved', 'won', 'safely', 'in time'];

const OLQ_SIGNALS = {
  'Initiative': ['took the lead', 'volunteered', 'started', 'immediately', 'on his own', 'on her own', 'without waiting', 'took initiative'],
  'Organising Ability': ['organised', 'organized', 'arranged', 'divided', 'assigned', 'planned', 'coordinated', 'collected'],
  'Cooperation': ['together', 'with friends', 'team', 'group', 'with the help', 'helped', 'jointly', 'villagers'],
  'Sense of Responsibility': ['informed', 'reported', 'police', 'authorities', 'returned', 'duty', 'ensured'],
  'Courage': ['rushed', 'jumped', 'despite', 'risk', 'faced', 'confronted', 'dived'],
  'Determination': ['kept', 'again', 'continued', 'did not give up', 'persisted', 'practised', 'practiced', 'trained'],
  'Speed of Decision': ['immediately', 'at once', 'quickly', 'without delay', 'promptly'],
  'Social Adaptability': ['adjusted', 'friends', 'neighbours', 'neighbors', 'community', 'mixed'],
  'Effective Intelligence': ['used', 'improvised', 'with a rope', 'with a stick', 'first aid', 'alternative', 'map'],
};

const words = (s) => (s.toLowerCase().match(/[a-z']+/g) || []);
const has = (s, list) => list.some((w) => s.toLowerCase().includes(w));

export function detectOLQs(text) {
  const t = text.toLowerCase();
  return Object.entries(OLQ_SIGNALS).filter(([, sig]) => sig.some((s) => t.includes(s))).map(([k]) => k);
}

export function watFeedback(word, sentence) {
  const s = (sentence || '').trim();
  const notes = [];
  let score = 3;
  if (!s) return { score: 0, notes: ['Left blank. In the real test, write something meaningful within 15 seconds.'], olqs: [] };
  const w = words(s);
  if (w.length < 4) { notes.push('Too short — a complete sentence reads better than a phrase.'); score--; }
  if (w.length > 16) { notes.push('Long sentence — in 15 seconds aim for 6–12 words.'); score--; }
  if (has(s, PREACHY)) { notes.push('Sounds like advice ("should/must"). Prefer an observation or action.'); score--; }
  const negs = NEGATIVE.filter((n) => w.includes(n) && n !== word.toLowerCase());
  if (negs.length) { notes.push(`Negative tone (${negs.join(', ')}). Turn it constructive.`); score--; }
  if (/^i\b/i.test(s)) notes.push('Starts with "I". Fine sometimes, but vary it across the test.');
  if (!s.toLowerCase().includes(word.toLowerCase().split(' ')[0].slice(0, 4))) notes.push('The stimulus word is not used — that is allowed, but check the link is clear.');
  if (!notes.length) notes.push('Positive, practical and concise. Good.');
  return { score: Math.max(0, score), notes, olqs: detectOLQs(s) };
}

export function srtFeedback(situation, reaction) {
  const s = (reaction || '').trim();
  const notes = [];
  let score = 3;
  if (!s) return { score: 0, notes: ['No reaction written. Try to attempt at least 45 of 60 in the real test.'], olqs: [] };
  const w = words(s);
  if (w.length < 6) { notes.push('Too brief — show what you do first, next, and the result.'); score--; }
  if (w.length > 45) { notes.push('Too long — telegraphic style saves time for more situations.'); score--; }
  if (!has(s, ACTION)) { notes.push('No clear action verb. What exactly do you do?'); score--; }
  if (!has(s, OUTCOME)) { notes.push('No outcome. Finish with the result of your action.'); score--; }
  if (has(s, ['ignore', 'ignored', 'ran away', 'left it', 'cried'])) { notes.push('Avoidance reaction. Selectors look for responsible action.'); score--; }
  if (!notes.length) notes.push('Complete reaction: action plus outcome. Good.');
  return { score: Math.max(0, score), notes, olqs: detectOLQs(s) };
}

export function storyFeedback(story) {
  const s = (story || '').trim();
  const notes = [];
  let score = 4;
  const w = words(s);
  if (w.length < 60) { notes.push(`Only ${w.length} words. A 4-minute TAT/PPDT story is usually 80–150 words.`); score--; }
  if (w.length > 220) { notes.push('Very long — you will not finish in 4 minutes under test conditions.'); score--; }
  if (!/\b(he|she|[A-Z][a-z]+)\b/.test(s)) { notes.push('No clear hero. Name your main character and give an age/role.'); score--; }
  if (!has(s, ACTION)) { notes.push('The hero does not act. Show planning and action, not just thoughts.'); score--; }
  if (!has(s, OUTCOME)) { notes.push('No clear outcome. End with a realistic positive result.'); score--; }
  if (has(s, ['died', 'suicide', 'killed himself', 'killed herself', 'murder'])) { notes.push('Tragic/violent ending. Keep stories constructive.'); score--; }
  if (has(s, ['magic', 'superpower', 'alien', 'miracle'])) { notes.push('Unrealistic elements. Keep it practical.'); score--; }
  const olqs = detectOLQs(s);
  if (olqs.length < 2) notes.push('Few officer-like qualities visible through actions. Show initiative, cooperation and planning.');
  if (!notes.length) notes.push('Well-structured story with a hero, action and outcome.');
  return { score: Math.max(0, score), notes, olqs };
}

export function sdFeedback(sections) {
  const notes = [];
  const keys = ['parents', 'teachers', 'friends', 'self', 'improve'];
  const missing = keys.filter((k) => !(sections?.[k] || '').trim());
  if (missing.length) notes.push(`Missing sections: ${missing.join(', ')}.`);
  const all = keys.map((k) => sections?.[k] || '').join(' ');
  const total = words(all).length;
  if (total < 150) notes.push(`About ${total} words in total. Most candidates write 200–300 words in 15 minutes.`);
  if (!has(sections?.self || '', ['weak', 'improv', 'work on', 'need to'])) notes.push('Your own opinion should honestly mention a weakness you are working on.');
  if ((sections?.improve || '').trim() && words(sections.improve).length < 15) notes.push('"Qualities to develop" is thin — name 2–3 qualities and how you are developing them.');
  if (!notes.length) notes.push('Balanced and complete. Make sure it matches your PIQ and interview answers.');
  return { notes, olqs: detectOLQs(all) };
}
