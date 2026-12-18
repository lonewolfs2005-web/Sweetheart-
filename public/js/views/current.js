// Monthly current-affairs packs with sources and a quiz per month.

// Say what kind of source it is, so people know how much to trust it.
function sourceLabel(url) {
  const host = new URL(url).hostname;
  if (/(^|\.)(gov\.in|nic\.in|mil)$/.test(host)) return 'Official source';
  if (/wikipedia\.org$/.test(host)) return 'Source: Wikipedia (check the official site)';
  return `Source: ${host.replace(/^www\./, '')}`;
}
import { h, card, pageTitle, ext, link } from '../lib/ui.js';
import { PACKS } from '../data/current-affairs.js';

export default function current({ store }) {
  const done = store.get().current.done;
  const total = PACKS.reduce((n, p) => n + p.items.length, 0);
  const read = Object.values(done).filter(Boolean).length;
  return h('div', {},
    pageTitle('Current affairs', `Monthly defence and national packs for GK and the SSB interview. ${read}/${total} items read.`),
    card(h('p', { class: 'notice' }, 'Each item links to the report it came from. Before you quote a detail in an exam or at SSB, confirm it on the official site (PIB, Ministry of Defence, service websites). New packs arrive with app updates.'),
      h('p', { class: 'small muted' }, 'At SSB, the interviewing officer often asks about recent defence news and your views on it. For each item, practise saying in one minute: what happened, why it matters for India, and your opinion.')),
    PACKS.map((p) => {
      const nQ = p.items.filter((i) => i.q).length;
      return card(
        h('div', { class: 'spread' }, h('h2', {}, p.month),
          nQ ? link(`Quiz (${nQ})`, `#/practice/run?${new URLSearchParams({ subject: 'Current Affairs', topic: p.month, count: String(nQ) })}`, 'btn small primary') : null),
        p.items.map((it, i) => {
          const key = `${p.id}-${i}`;
          const box = h('input', { type: 'checkbox', checked: !!done[key], 'aria-label': `Mark "${it.title}" as read`, onChange: (e) => store.update((s) => { s.current.done[key] = e.target.checked; }) });
          return h('div', { class: 'ca-item' },
            h('label', { class: 'inline' }, box, h('strong', {}, it.title)),
            h('p', { class: 'small muted' }, new Date(it.date + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })),
            h('p', {}, it.detail),
            h('p', { class: 'small' }, ext(sourceLabel(it.source), it.source), it.also ? ' · ' : null, it.also ? ext('Second source', it.also) : null),
          );
        }),
      );
    }),
  );
}
