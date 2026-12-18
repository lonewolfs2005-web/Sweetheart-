// Personal study planner. Pure functions (no DOM), unit-tested in Node.
// Builds a week-by-week plan to the exam date and today's task list, and
// adapts both to weak topics (from quiz history) and due mistakes.
import { staticTopics } from './quiz.js';
import { topicsFor } from './generators.js';
import { figureTopics } from './figures.js';

const DAY = 86400000;

// Relative weight of each subject per exam target.
const WEIGHTS = {
  cds: { 'Elementary Mathematics': 1, English: 1, 'General Knowledge': 1, 'Current Affairs': 0.3 },
  afcat: { English: 0.9, 'General Knowledge': 0.8, 'Current Affairs': 0.3, 'Elementary Mathematics': 0.7, Reasoning: 0.7, 'Non-verbal Reasoning': 0.4, 'Military Aptitude': 0.3 },
};
WEIGHTS.both = Object.fromEntries([...new Set([...Object.keys(WEIGHTS.cds), ...Object.keys(WEIGHTS.afcat)])].map((k) => [k, Math.max(WEIGHTS.cds[k] || 0, WEIGHTS.afcat[k] || 0)]));

export function topicsForSubject(subject) {
  if (subject === 'Non-verbal Reasoning') return figureTopics();
  if (subject === 'Elementary Mathematics' || subject === 'Reasoning') return topicsFor(subject);
  return staticTopics(subject);
}

export function phaseFor(weekIndex, totalWeeks) {
  if (totalWeeks <= 2) return 'revision';
  const f = weekIndex / totalWeeks;
  if (totalWeeks - weekIndex <= Math.max(2, Math.round(totalWeeks * 0.2))) return 'revision';
  return f < 0.5 ? 'foundation' : 'practice';
}

export const PHASES = {
  foundation: { label: 'Foundation', note: 'Cover the syllabus topic by topic with untimed practice and explanations. One sectional mock a week.' },
  practice: { label: 'Practice', note: 'Timed topic sets, two full mocks a week (one per paper), and one official UPSC paper on the answer sheet.' },
  revision: { label: 'Revision', note: 'Full mocks every other day, official papers, the mistake notebook daily and current affairs. No new topics.' },
};

export function buildPlan({ examDate, today = new Date(), hours = 3, days = 6, target = 'both', weakSubjects = [], weakTopics = [], due = 0 }) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = examDate ? new Date(examDate + 'T00:00:00') : null;
  const rawLeft = end && !Number.isNaN(end.getTime()) ? Math.ceil((end - start) / DAY) : null;
  // A date that has passed is treated like no date (12-week plan) and flagged.
  const passed = rawLeft != null && rawLeft < 0;
  const daysLeft = passed ? null : rawLeft;
  const totalWeeks = daysLeft == null ? 12 : Math.max(1, Math.ceil(daysLeft / 7));
  const w = { ...(WEIGHTS[target] || WEIGHTS.both) };
  for (const s of weakSubjects) if (w[s]) w[s] *= 1.5;
  const subjects = Object.keys(w);
  const sum = subjects.reduce((a, s) => a + w[s], 0);
  const minutesPerDay = Math.max(30, Math.round((Number(hours) || 0) * 60));
  const share = Object.fromEntries(subjects.map((s) => [s, w[s] / sum]));

  const weeks = [];
  for (let i = 0; i < Math.min(totalWeeks, 52); i++) {
    const phase = phaseFor(i, totalWeeks);
    const ws = new Date(start.getTime() + i * 7 * DAY);
    const mocks = phase === 'foundation' ? 1 : phase === 'practice' ? 2 : 3;
    weeks.push({ n: i + 1, start: ws.toISOString().slice(0, 10), phase, mocks, hours: Math.round((minutesPerDay * days) / 6) / 10,
      split: Object.fromEntries(subjects.map((s) => [s, Math.round(share[s] * minutesPerDay * days / 60 * 10) / 10])) });
  }

  // Today's tasks: rotate subjects and topics by day number so each day differs.
  const dayN = Math.floor(start.getTime() / DAY);
  const week0 = weeks[0];
  const tasks = [];
  if (due > 0) tasks.push({ kind: 'review', label: `Review ${due} due mistake${due > 1 ? 's' : ''}`, minutes: Math.min(30, 2 * due), href: '#/practice/run?review=1' });
  const weakFirst = weakTopics.slice(0, 2);
  for (const wt of weakFirst) tasks.push({ kind: 'weak', label: `Fix a weak topic: ${wt.subject} · ${wt.topic}`, minutes: 25, href: `#/practice/run?${new URLSearchParams({ subject: wt.subject, topic: wt.topic, count: '15' })}` });
  const order = subjects.filter((s) => s !== 'Current Affairs').sort((a, b) => w[b] - w[a]);
  const todays = order.length <= 2 ? order : [order[dayN % order.length], order[(dayN + 1) % order.length]];
  const studyMin = Math.max(20, minutesPerDay - tasks.reduce((a, t) => a + t.minutes, 0) - 20);
  for (const s of todays) {
    const topics = topicsForSubject(s);
    const topic = topics.length ? topics[(dayN + s.length) % topics.length] : null;
    const timed = week0?.phase !== 'foundation';
    const q = new URLSearchParams({ subject: s, count: '15' });
    if (topic && week0?.phase !== 'revision') q.set('topic', topic);
    if (timed) q.set('timed', '1');
    tasks.push({ kind: 'study', label: `${s}${topic && week0?.phase !== 'revision' ? ` · ${topic}` : ''}${timed ? ' (timed)' : ''}`, minutes: Math.round(studyMin / todays.length), href: `#/practice/run?${q}` });
  }
  // Keep study tasks inside the hours the person set (fitness is separate).
  const studyTotal = tasks.reduce((a, t) => a + t.minutes, 0) + 15;
  if (studyTotal > minutesPerDay) {
    const f = minutesPerDay / studyTotal;
    for (const t of tasks) t.minutes = Math.max(5, Math.round(t.minutes * f / 5) * 5);
  }
  // A full mock on fixed weekdays according to the phase.
  const weekday = start.getDay(); // 0 = Sunday
  const mockDays = { foundation: [0], practice: [3, 0], revision: [1, 3, 5] }[week0?.phase || 'foundation'];
  if (mockDays.includes(weekday)) tasks.push({ kind: 'mock', label: 'Full-length mock (exam conditions)', minutes: 120, href: '#/practice' });
  tasks.push({ kind: 'current', label: 'Current affairs: read one item and explain it aloud in 1 minute', minutes: minutesPerDay < 60 ? 5 : 15, href: '#/current' });
  tasks.push({ kind: 'fitness', label: 'Fitness: today\'s session from the 12-week plan', minutes: 40, href: '#/fitness' });
  return { daysLeft, passed, totalWeeks, weeks, tasks, minutesPerDay, phase: week0?.phase || 'foundation' };
}
