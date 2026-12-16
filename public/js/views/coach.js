import { h, card, pageTitle, list, btn, link, kids } from '../lib/ui.js';
import { api } from '../lib/api.js';
import { watFeedback, srtFeedback, storyFeedback, sdFeedback } from '../lib/feedback.js';

const KINDS = {
  interview: { label: 'Interview answer', prompt: 'Question', needsPrompt: true },
  tat: { label: 'TAT / PPDT story', prompt: 'Picture description (optional)' },
  wat: { label: 'WAT sentences (one per line: WORD: sentence)' },
  srt: { label: 'SRT reaction', prompt: 'Situation', needsPrompt: true },
  sd: { label: 'Self Description' },
  lecturette: { label: 'Lecturette outline', prompt: 'Topic', needsPrompt: true },
};

export default async function coach({ store, params }) {
  let meta = { aiEnabled: false };
  try { meta = await api.get('/api/meta'); } catch { /* offline */ }
  const kind = KINDS[params.kind] ? params.kind : 'interview';
  const s = store.get();
  const kindSel = h('select', { id: 'kind' }, Object.entries(KINDS).map(([k, v]) => h('option', { value: k, selected: k === kind }, v.label)));
  const promptIn = h('input', { id: 'prompt', maxlength: 500, value: params.q || '' });
  const promptLabel = h('label', { for: 'prompt' });
  const prefill = () => {
    const k = kindSel.value;
    if (k === 'interview' && params.q) return s.ssb.interview[params.q] || '';
    if (k === 'sd' && s.ssb.sd) return ['parents', 'teachers', 'friends', 'self', 'improve'].map((x) => `${x.toUpperCase()}: ${s.ssb.sd[x] || ''}`).join('\n\n');
    if (k === 'tat') { const last = s.ssb.tat.at(-1); const st = last?.stories?.find((x) => x.text); if (st) { promptIn.value = st.prompt; return st.text; } }
    if (k === 'wat') { const last = s.ssb.wat.at(-1); if (last) return last.responses.filter((r) => r.text).slice(0, 20).map((r) => `${r.item}: ${r.text}`).join('\n'); }
    if (k === 'srt') { const last = s.ssb.srt.at(-1); const r = last?.responses?.find((x) => x.text); if (r) { promptIn.value = r.item; return r.text; } }
    return '';
  };
  const text = h('textarea', { id: 'text', style: { minHeight: '12rem' }, maxlength: 6000 });
  const out = h('div', { 'aria-live': 'polite' });
  const syncKind = () => {
    const k = KINDS[kindSel.value];
    promptLabel.textContent = k.prompt || '';
    promptLabel.hidden = !k.prompt; promptIn.hidden = !k.prompt;
    text.value = prefill();
  };
  kindSel.addEventListener('change', syncKind);
  syncKind();

  const go = async (button) => {
    const k = kindSel.value;
    const content = text.value.trim();
    if (content.length < 5) { out.replaceChildren(...kids(card(h('p', {}, 'Write something first.')))); return; }
    const local = localFeedback(k, promptIn.value, content);
    out.replaceChildren(...kids(card(h('h2', {}, 'Instant check (offline)'), list(local.notes), local.olqs?.length ? h('p', { class: 'small' }, `OLQs visible: ${local.olqs.join(', ')}`) : null)));
    if (!meta.aiEnabled) return;
    button.disabled = true;
    const wait = h('p', { class: 'muted' }, 'AI coach is reading your answer…');
    out.append(wait);
    try {
      const res = await api.post('/api/coach', { kind: k, prompt: promptIn.value.slice(0, 500), content: content.slice(0, 6000) });
      wait.replaceWith(card(h('h2', {}, 'AI coach feedback'), h('div', { style: { whiteSpace: 'pre-wrap' } }, res.feedback), h('p', { class: 'small muted' }, 'AI feedback can be wrong. Treat it as a second opinion, not the board\'s verdict.')));
    } catch (e) {
      wait.replaceWith(card(h('p', { class: 'muted' }, e.status === 429 ? 'You have reached the AI coach limit for now. Try again later.' : 'The AI coach is unavailable right now. The offline check above still applies.')));
    } finally { button.disabled = false; }
  };
  const goBtn = btn('Get feedback', () => go(goBtn), 'primary');

  return h('div', {},
    pageTitle('AI coach', meta.aiEnabled ? 'Personalised feedback on your SSB responses, based on the 15 OLQs.' : 'Offline mode: rule-based feedback. AI feedback appears when the app is connected to a server with the AI coach enabled.'),
    card(
      h('label', { for: 'kind' }, 'What do you want feedback on?'), kindSel,
      promptLabel, promptIn,
      h('label', { for: 'text' }, 'Your response'), text,
      h('div', { class: 'row', style: { marginTop: '.75rem' } }, goBtn),
      h('p', { class: 'small muted' }, meta.aiEnabled ? 'Only the text in this box is sent to the AI service, never your name or other data. See Settings → Privacy.' : ''),
    ),
    out,
    card(h('h2', {}, 'Where to write responses'), h('div', { class: 'row' }, link('WAT', '#/ssb/wat', 'btn small'), link('SRT', '#/ssb/srt', 'btn small'), link('TAT', '#/ssb/tat', 'btn small'), link('SD', '#/ssb/sd', 'btn small'), link('Interview', '#/ssb/interview', 'btn small'))),
  );
}

function localFeedback(kind, prompt, content) {
  if (kind === 'wat') {
    const lines = content.split('\n').map((l) => l.split(':')).filter((p) => p.length > 1);
    const notes = lines.slice(0, 30).map(([w, ...rest]) => { const f = watFeedback(w.trim(), rest.join(':').trim()); return `${w.trim()}: ${f.notes[0]}`; });
    return { notes: notes.length ? notes : ['Use the format WORD: sentence, one per line.'] };
  }
  if (kind === 'srt') return srtFeedback(prompt, content);
  if (kind === 'tat') return storyFeedback(content);
  if (kind === 'sd') {
    const sec = {};
    for (const part of content.split(/\n\s*\n/)) { const m = part.match(/^(PARENTS|TEACHERS|FRIENDS|SELF|IMPROVE):\s*([\s\S]*)/i); if (m) sec[m[1].toLowerCase()] = m[2]; }
    return sdFeedback(Object.keys(sec).length ? sec : { self: content });
  }
  const words = content.split(/\s+/).length;
  const notes = [];
  if (words < 25) notes.push('Very short. Add a specific example from your life.');
  if (words > 250) notes.push('Long. In an interview, aim for 30–90 seconds per answer.');
  if (!/\b(I|my|me)\b/.test(content) && kind === 'interview') notes.push('Make it personal: what did you do, and what did you learn?');
  if (/\b(always|never|everyone|nobody)\b/i.test(content)) notes.push('Avoid absolute words (always, never, everyone). They invite cross-questioning.');
  if (!notes.length) notes.push('Reasonable length and personal. Check that it is honest and consistent with your PIQ.');
  return { notes };
}
