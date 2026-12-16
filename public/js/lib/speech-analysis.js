// Offline analysis of a spoken answer (from speech-to-text). Pure, unit-tested.
// Measures pace, filler words, hedging, repetition and structure, and lists
// the OLQ signals the words suggest. It cannot judge voice, posture or eye
// contact; the feedback says so.
import { detectOLQs } from './feedback.js';

export const SPEAK_KINDS = {
  interview: { label: 'Interview answer', seconds: 120, ideal: [60, 120] },
  narration: { label: 'PPDT narration', seconds: 60, ideal: [45, 60] },
  lecturette: { label: 'Lecturette', seconds: 180, ideal: [150, 180] },
};

const FILLERS = ['um', 'umm', 'uh', 'uhh', 'er', 'erm', 'ah', 'hmm', 'like', 'basically', 'actually', 'literally', 'you know', 'i mean', 'sort of', 'kind of', 'so yeah', 'okay so'];
const HEDGES = ['maybe', 'i think', 'i guess', 'probably', 'perhaps', 'i am not sure', "i'm not sure", 'kind of', 'sort of', 'try to', 'hopefully'];
const STRUCTURE = {
  interview: [['situation or context', /\b(when|in (class|college|school|my)|during|at the time|once)\b/], ['action you took', /\b(i (decided|organi[sz]ed|led|took|started|helped|planned|spoke|made|ensured|managed))\b/], ['result', /\b(result|as a result|finally|in the end|we won|it worked|succeeded|learn(t|ed))\b/]],
  narration: [['what led to the situation', /\b(was|were|had|after|because)\b/], ['what the hero does', /\b(decided|organi[sz]ed|took|called|rushed|helped|planned|arranged|led)\b/], ['positive outcome', /\b(finally|safely|in the end|succeeded|won|saved|solved|happy|recovered)\b/]],
  lecturette: [['introduction / definition', /\b(today i|my topic|is defined|refers to|introduction|good (morning|afternoon|evening))\b/], ['points with examples', /\b(first(ly)?|second(ly)?|third(ly)?|for example|for instance|such as)\b/], ['conclusion / way forward', /\b(to conclude|in conclusion|way forward|to sum up|therefore|thank you)\b/]],
};

const count = (text, phrase) => {
  const re = new RegExp(`(^|[^a-z'])${phrase.replace(/ /g, '\\s+')}(?=$|[^a-z'])`, 'g');
  return (text.match(re) || []).length;
};

export function analyseSpeech(transcript, seconds, kind = 'interview') {
  const text = ` ${String(transcript || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ')} `;
  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const n = words.length;
  const min = Math.max(seconds, 1) / 60;
  const wpm = Math.round(n / min);
  const fillers = FILLERS.map((f) => [f, count(text, f)]).filter(([, c]) => c);
  const fillerTotal = fillers.reduce((a, [, c]) => a + c, 0);
  const hedges = HEDGES.map((f) => [f, count(text, f)]).filter(([, c]) => c);
  // Same word repeated back-to-back ("the the") or a 3-word phrase repeated.
  let stutters = 0;
  for (let i = 1; i < n; i++) if (words[i] === words[i - 1] && words[i].length > 1) stutters++;
  const k = SPEAK_KINDS[kind] || SPEAK_KINDS.interview;
  const parts = (STRUCTURE[kind] || STRUCTURE.interview).map(([label, re]) => ({ label, ok: re.test(text) }));
  const unique = new Set(words.filter((w) => w.length > 3)).size;

  const notes = [];
  if (n < 15) notes.push('Very little was captured. Speak closer to the phone, or check the microphone permission.');
  if (seconds < k.ideal[0]) notes.push(`You spoke for ${Math.round(seconds)} s; aim for ${k.ideal[0]}–${k.ideal[1]} s for a ${k.label.toLowerCase()}.`);
  if (seconds > k.ideal[1] + 5) notes.push(`You went over time (${Math.round(seconds)} s, limit ${k.ideal[1]} s). Practise finishing on time; boards notice.`);
  if (n >= 15) {
    if (wpm > 170) notes.push(`Pace ${wpm} words/min is fast. Slow down to 130–160 so the board can follow you.`);
    else if (wpm < 100) notes.push(`Pace ${wpm} words/min is slow or has long pauses. Plan your first sentence before you start.`);
    else notes.push(`Pace ${wpm} words/min is comfortable.`);
  }
  const fpm = fillerTotal / min;
  if (fillerTotal) notes.push(`${fillerTotal} filler word(s) (${fillers.map(([f, c]) => `"${f}" ×${c}`).join(', ')}). ${fpm > 4 ? 'That is a lot: replace fillers with a short silent pause.' : 'Keep reducing them.'}`);
  else if (n >= 15) notes.push('No filler words detected. Good.');
  if (hedges.length) notes.push(`Hedging words (${hedges.map(([f]) => `"${f}"`).join(', ')}) can sound unsure. State facts and decisions directly.`);
  if (stutters > 2) notes.push(`${stutters} repeated words. Slow down slightly to avoid restarting sentences.`);
  const missing = parts.filter((p) => !p.ok).map((p) => p.label);
  if (missing.length && n >= 15) notes.push(`Structure: add ${missing.join(', ')}.`);
  notes.push('This checks your words only. Record a video of yourself too: posture, eye contact and a steady voice matter as much.');

  // 0–100: weighted on pace, fillers, structure and time.
  let score = 100;
  if (n >= 15) { if (wpm > 170 || wpm < 100) score -= 15; } else score -= 50;
  score -= Math.min(25, Math.round(fpm * 5));
  score -= Math.min(10, hedges.length * 3);
  score -= missing.length * 8;
  if (seconds < k.ideal[0] || seconds > k.ideal[1] + 5) score -= 10;
  return { words: n, wpm, seconds: Math.round(seconds), fillers, fillerTotal, hedges, stutters, structure: parts, vocabulary: unique, olqs: detectOLQs(text), notes, score: Math.max(0, score) };
}
