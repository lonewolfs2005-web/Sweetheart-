// 360° Self Description: traits rated 1–5 by self and others, compared to find
// blind spots (others rate you lower) and hidden strengths (others rate you
// higher). Pure functions, unit-tested.

export const SD_TRAITS = [
  { id: 'resp', label: 'Responsible / dependable' },
  { id: 'init', label: 'Takes initiative' },
  { id: 'coop', label: 'Cooperative, works well with others' },
  { id: 'lead', label: 'Leads and influences others' },
  { id: 'calm', label: 'Stays calm under pressure' },
  { id: 'honest', label: 'Honest and straightforward' },
  { id: 'social', label: 'Gets along with all kinds of people' },
  { id: 'decide', label: 'Takes decisions quickly' },
  { id: 'express', label: 'Expresses ideas clearly' },
  { id: 'fit', label: 'Physically active and energetic' },
];

export const SD_ROLES = [
  { id: 'self', label: 'Self' },
  { id: 'parent', label: 'Parent / guardian' },
  { id: 'teacher', label: 'Teacher / boss' },
  { id: 'friend', label: 'Friend' },
];

export function compare360(responses) {
  const self = responses.filter((r) => r.role === 'self').at(-1);
  const others = responses.filter((r) => r.role !== 'self');
  const rows = SD_TRAITS.map((t) => {
    const vals = others.map((r) => r.ratings?.[t.id]).filter((v) => typeof v === 'number');
    const o = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
    const sv = typeof self?.ratings?.[t.id] === 'number' ? self.ratings[t.id] : null;
    let flag = null;
    if (o != null && sv != null) { if (sv - o >= 1) flag = 'blind spot'; else if (o - sv >= 1) flag = 'hidden strength'; }
    return { id: t.id, label: t.label, self: sv, others: o, n: vals.length, flag };
  }).filter((r) => r.self != null || r.others != null);
  const notes = [];
  if (!self) notes.push('Add your own ratings as "Self" to see the gaps.');
  if (others.length && others.length < 3) notes.push('Get at least 3 other people (parent, teacher, friend) for a fair picture.');
  const blind = rows.filter((r) => r.flag === 'blind spot');
  const hidden = rows.filter((r) => r.flag === 'hidden strength');
  if (blind.length) notes.push(`Blind spots: ${blind.map((r) => r.label.toLowerCase()).join('; ')}. You rate yourself higher than others do. In your SD, don't claim these as strengths. Work on them and mention the effort honestly.`);
  if (hidden.length) notes.push(`Hidden strengths: ${hidden.map((r) => r.label.toLowerCase()).join('; ')}. Others value these more than you think. You can write them in the parents/teachers/friends sections of your SD.`);
  const low = rows.filter((r) => r.others != null && r.others < 3);
  if (low.length) notes.push(`Rated below 3 by others: ${low.map((r) => r.label.toLowerCase()).join('; ')}. Pick one and build a concrete habit for it before your SSB.`);
  return { rows, notes, self: !!self, others: others.length };
}

export function questionnaireText(name = '') {
  return [
    `Hi! ${name ? `This is ${name}. ` : ''}I'm preparing for the SSB (officer selection) interview.`,
    'Please answer honestly; this helps me more than compliments. Rate me 1 (weak) to 5 (strong):',
    ...SD_TRAITS.map((t, i) => `${i + 1}. ${t.label}: _`),
    'A. What do you like most about me?',
    'B. What should I improve?',
    'Thank you!',
  ].join('\n');
}
