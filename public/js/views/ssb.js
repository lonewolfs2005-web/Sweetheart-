import { h, card, pageTitle, list, btn, link, details, countdown, toast, fmtDate, kids } from '../lib/ui.js';
import { OLQS, SSB_PROCEDURE, AFSB, GUIDES, WAT_WORDS, WAT_EXAMPLES, SRT_SITUATIONS, PICTURE_PROMPTS, INTERVIEW_QUESTIONS, LECTURETTE_TOPICS, GD_TOPICS, DOCUMENTS, PACKING, MEDICAL_BASICS } from '../data/ssb.js';
import { watFeedback, srtFeedback, storyFeedback, sdFeedback } from '../lib/feedback.js';
import { uid } from '../lib/store.js';

const sample = (arr, n) => arr.slice().sort(() => Math.random() - 0.5).slice(0, n);
const back = () => h('p', {}, link('← SSB & AFSB', '#/ssb'));

function index({ store }) {
  const s = store.get().ssb;
  const t = (href, title, body) => h('a', { class: 'tile', href }, h('h3', {}, title), h('p', { class: 'small muted' }, body));
  return h('div', {},
    pageTitle('SSB & AFSB interview', 'Everything for the 5-day Services Selection Board and the Air Force Selection Board.'),
    h('h2', {}, 'Understand'),
    h('div', { class: 'grid' },
      t('#/ssb/procedure', '5-day procedure', 'What happens on each day, from reporting to conference.'),
      t('#/ssb/olq', '15 Officer-Like Qualities', 'What the board assesses, plus a self-rating tracker.'),
      t('#/ssb/afsb', 'AFSB & CPSS', 'Air Force board differences and the pilot aptitude test.'),
      t('#/ssb/documents', 'Documents & packing', 'Checklists so nothing is left behind.'),
      t('#/ssb/medical', 'Medical basics', 'Common, often fixable, rejection causes.'),
    ),
    h('h2', { style: { marginTop: '1.25rem' } }, 'Practise (timed, like the real test)'),
    h('div', { class: 'grid' },
      t('#/practice/run?mock=oir-drill', 'OIR drill', '20 verbal reasoning questions in 10 minutes.'),
      t('#/ssb/ppdt', 'PPDT', '30 s observe, 1 min characters, 4 min story.'),
      t('#/ssb/tat', 'TAT', `12 stories at 4 min each. ${s.tat.length} session(s) saved.`),
      t('#/ssb/wat', 'WAT', `60 words, 15 s each. ${s.wat.length} session(s) saved.`),
      t('#/ssb/srt', 'SRT', `60 situations in 30 min. ${s.srt.length} session(s) saved.`),
      t('#/ssb/sd', 'Self Description', '15-minute timed SD with structure checks.'),
      t('#/ssb/gto', 'GTO: GD, GPE, lecturette', 'Topics, timers and a task guide.'),
      t('#/ssb/interview', 'Interview prep', 'Question bank by category. Write and save your answers.'),
      t('#/coach', 'AI coach', 'Get feedback on any answer you have written.'),
    ),
    card(h('h2', {}, 'How to use this section'), list([
      'Do one psych test daily (rotate WAT, SRT and TAT) under real timing. Read the feedback, then rewrite your weakest five responses.',
      'Prepare your PIQ answers in Interview prep. Every line you write in the PIQ can become a question.',
      'Practise a lecturette every other day: 3 minutes of preparation, 3 minutes of speaking, out loud.',
      'Keep your SD, TAT themes and interview answers consistent. The board compares all of them.',
    ])),
  );
}

// ---------------------------------------------------------------- tools
const TOOLS = {
  procedure: () => h('div', {}, back(), pageTitle('The 5-day SSB procedure', 'The same broad structure applies to Army, Navy and Air Force boards. Check your call-up letter for specifics.'),
    SSB_PROCEDURE.map((d) => card(h('h2', {}, `${d.day}: ${d.title}`), list(d.points))),
    ['oir', 'ppdt', 'tat', 'wat', 'srt', 'sd', 'gto', 'interview'].map((k) => details(GUIDES[k].title, list(GUIDES[k].body)))),

  olq: ({ store }) => {
    const s = store.get().ssb.olq;
    return h('div', {}, back(), pageTitle('15 Officer-Like Qualities (OLQs)', 'Rate yourself honestly each month (1 = weak, 5 = strong) and work on the lowest two.'),
      OLQS.map((f) => card(h('h2', {}, f.factor), f.items.map((o) => h('div', { class: 'spread', style: { borderBottom: '1px solid var(--border)', padding: '.5rem 0' } },
        h('div', { style: { flex: '1 1 260px' } }, h('strong', {}, o.name), h('p', { class: 'small muted' }, o.desc)),
        h('select', { 'aria-label': `Self rating for ${o.name}`, style: { width: '7rem' }, onChange: (e) => store.update((st) => { st.ssb.olq[o.name] = Number(e.target.value); }) },
          h('option', { value: 0 }, 'Rate…'), [1, 2, 3, 4, 5].map((n) => h('option', { value: n, selected: s[o.name] === n }, `${n} / 5`))),
      )))),
      card(h('p', { class: 'small muted' }, 'OLQs are not "shown" by using the right words. They are inferred from what you actually do in tests, tasks and life. Build them through real responsibilities: NCC, sports captaincy, volunteering, organising events.')));
  },

  afsb: () => h('div', {}, back(), pageTitle('AFSB & CPSS', AFSB.overview),
    card(h('h2', {}, 'What is different at the AFSB'), list(AFSB.differences)),
    card(h('h2', {}, 'CPSS preparation tips'), list(AFSB.cpssTips)),
    card(h('h2', {}, 'Selection boards'), Object.entries(AFSB.ssbBoards).map(([svc, places]) => h('p', {}, h('strong', {}, `${svc}: `), places.join(', '))),
      h('p', { class: 'small muted' }, 'Board locations can change. Your call-up letter is authoritative.'))),

  documents: ({ store }) => h('div', {}, back(), pageTitle('Documents & packing checklist'),
    card(h('h2', {}, 'Documents'), checklist(store, 'doc', DOCUMENTS)),
    card(h('h2', {}, 'Packing'), checklist(store, 'pack', PACKING)),
    h('p', { class: 'notice' }, 'Follow the exact list in your call-up letter. Carry originals and several self-attested photocopies.')),

  medical: () => h('div', {}, back(), pageTitle('Medical basics'), card(list(MEDICAL_BASICS))),

  wat: (ctx) => timedSeries(ctx, {
    key: 'wat', title: 'Word Association Test', items: sample(WAT_WORDS, 60), seconds: 15,
    intro: '60 words, 15 seconds each. Type the first meaningful sentence. The test moves on automatically.',
    render: (w) => h('div', { class: 'big-word' }, w),
    feedback: (w, text) => watFeedback(w, text),
    example: (w) => WAT_EXAMPLES[w],
  }),

  srt: (ctx) => timedSeries(ctx, {
    key: 'srt', title: 'Situation Reaction Test', items: sample(SRT_SITUATIONS, 60), seconds: 30, totalSeconds: 30 * 60,
    intro: '60 situations in 30 minutes (30 s average). Write brief, complete reactions. Press Enter for the next one; the overall clock is what matters.',
    render: (s) => h('p', { class: 'q-text' }, s),
    feedback: (s, text) => srtFeedback(s, text),
  }),

  tat: (ctx) => storyTest(ctx, { key: 'tat', title: 'TAT', count: 12, observe: 30, write: 240, blankLast: true }),
  ppdt: (ctx) => storyTest(ctx, { key: 'tat', title: 'PPDT', count: 1, observe: 30, write: 240, characters: true }),

  sd: ({ store }) => {
    const prev = store.get().ssb.sd || {};
    const fields = [['parents', 'What do your parents think of you?'], ['teachers', 'What do your teachers / employers think of you?'], ['friends', 'What do your friends think of you?'], ['self', 'What do you think of yourself?'], ['improve', 'What qualities would you like to develop?']];
    const areas = Object.fromEntries(fields.map(([k]) => [k, h('textarea', { id: `sd-${k}`, value: prev[k] || '' })]));
    const timerEl = h('span', { class: 'timer' }, '15:00');
    const out = h('div', {});
    let t = null;
    return h('div', {}, back(), pageTitle('Self Description (15 minutes)', GUIDES.sd.body[0]),
      h('div', { class: 'quiz-top' }, btn('Start 15-min timer', () => { t?.stop(); t = countdown(timerEl, 900, () => toast("Time's up")); }, 'small'), timerEl),
      card(fields.map(([k, label]) => h('div', {}, h('label', { for: `sd-${k}` }, label), areas[k]))),
      h('div', { class: 'row' }, btn('Save & check', () => {
        t?.stop();
        const sec = Object.fromEntries(fields.map(([k]) => [k, areas[k].value.slice(0, 4000)]));
        store.update((s) => { s.ssb.sd = { ...sec, date: Date.now() }; });
        const fb = sdFeedback(sec);
        out.replaceChildren(...kids(card(h('h2', {}, 'Feedback'), list(fb.notes), fb.olqs.length ? h('p', {}, 'OLQs visible: ', fb.olqs.join(', ')) : null, link('Get detailed AI feedback →', '#/coach?kind=sd'))));
      }, 'primary')),
      out);
  },

  gto: () => {
    const lect = h('div', {});
    const gd = h('div', {});
    const newLect = () => {
      const topics = sample(LECTURETTE_TOPICS, 4);
      const timerEl = h('span', { class: 'timer' }, '3:00');
      let t = null;
      lect.replaceChildren(...kids(h('p', {}, 'Pick one topic: you have 3 minutes to prepare, then 3 minutes to speak.'), list(topics),
        h('div', { class: 'row' }, timerEl,
          btn('Prepare (3:00)', () => { t?.stop(); t = countdown(timerEl, 180, () => toast('Preparation over. Start speaking.')); }, 'small'),
          btn('Speak (3:00)', () => { t?.stop(); t = countdown(timerEl, 180, () => toast('Time. Conclude now.')); }, 'small primary'),
          btn('New topics', newLect, 'small')),
        h('p', { class: 'small muted' }, 'Structure: introduction (30 s) → three points with facts or examples (2 min) → conclusion with your view (30 s).')));
    };
    const newGd = () => gd.replaceChildren(...kids(list(sample(GD_TOPICS, 2)), btn('New GD topics', newGd, 'small')));
    newLect(); newGd();
    return h('div', {}, back(), pageTitle('GTO tasks', 'Group Testing Officer series: group discussion, planning, outdoor tasks and lecturette.'),
      card(h('h2', {}, 'How to perform'), list(GUIDES.gto.body)),
      card(h('h2', {}, 'Lecturette practice'), lect),
      card(h('h2', {}, 'Group discussion topics'), gd, h('p', { class: 'small muted' }, 'Practise with friends: about 20 minutes per topic. Speak early, back points with facts, and invite quiet members in.')),
      card(h('h2', {}, 'GPE (planning exercise) method'), list([
        'Read the narrative and note: your group, resources (vehicles, money, tools), time now, distances and speeds.',
        'List the problems and rank them: life-threatening first (a bomb, an injured person, a fire), then the larger public harm, then your original task.',
        'Allot people and resources to each problem; work out times using distance ÷ speed.',
        'Write the plan in short points, with a timeline, in about 10 minutes.',
      ])),
      card(h('h2', {}, 'Outdoor task rules (PGT / HGT / command task)'), list([
        'Out-of-bounds areas are usually painted red. Touching them means restarting from the start line.',
        'Colour rule: structures are painted in colours that say who or what may touch them (you, the helping material, or neither). The GTO explains the scheme. Note it carefully.',
        'Helping material must not be thrown or jumped with; rigidity rules apply to planks and logs.',
        'Group rule: the task is complete only when the whole group and the load cross.',
        'Distance rule: a gap that cannot be crossed by jumping must be bridged with material.',
      ]), h('p', { class: 'small muted' }, 'Rules are explained by the GTO before each task. Always follow that briefing over any guide.')));
  },

  interview: ({ store }) => {
    const saved = store.get().ssb.interview;
    return h('div', {}, back(), pageTitle('Interview preparation', 'Write your answers. Short, honest and specific beats long and memorised. Answers save as you type.'),
      card(list(GUIDES.interview.body)),
      Object.entries(INTERVIEW_QUESTIONS).map(([cat, qs]) => card(h('h2', {}, cat), qs.map((q, k) => {
        const id = `iv-${cat}-${k}`.replace(/[^a-z0-9-]/gi, '-');
        let tmr;
        return details(q, h('label', { for: id }, 'Your answer'), h('textarea', { id, value: saved[q] || '', onInput: (e) => {
          clearTimeout(tmr); const v = e.target.value.slice(0, 4000);
          tmr = setTimeout(() => store.update((s) => { s.ssb.interview[q] = v; }), 600);
        } }), link('Get AI feedback on this answer →', `#/coach?kind=interview&q=${encodeURIComponent(q)}`));
      }))));
  },
};

function checklist(store, prefix, items) {
  const s = store.get().ssb.olq; // reuse a small map for checkbox state
  return h('ul', { class: 'checklist' }, items.map((t, k) => {
    const id = `${prefix}-${k}`;
    return h('li', {}, h('label', { class: 'inline', for: id }, h('input', { type: 'checkbox', id, checked: !!s[`chk:${id}`], onChange: (e) => store.update((st) => { if (e.target.checked) st.ssb.olq[`chk:${id}`] = 1; else delete st.ssb.olq[`chk:${id}`]; }) }), t));
  }));
}

// WAT / SRT runner: one item at a time with a per-item (or overall) clock.
function timedSeries({ store, onLeave }, cfg) {
  const root = h('div', {});
  const responses = [];
  let i = 0, itemTimer = null, overall = null, done = false;
  const input = h('input', { type: 'text', 'aria-label': 'Your response', autocomplete: 'off', autocapitalize: 'sentences', maxlength: 300 });
  const timerEl = h('span', { class: 'timer' });
  const overallEl = h('span', { class: 'timer' });
  const stage = h('div', {});
  const bar = h('div', { class: 'progress' }, h('span'));
  onLeave(() => { itemTimer?.stop(); overall?.stop(); });

  const next = () => {
    if (done) return;
    responses[i] = { item: cfg.items[i], text: input.value.trim() };
    i++;
    if (i >= cfg.items.length) return finish();
    show();
  };
  const show = () => {
    input.value = '';
    bar.firstChild.style.width = `${(i / cfg.items.length) * 100}%`;
    stage.replaceChildren(...kids(h('p', { class: 'muted small' }, `${i + 1} / ${cfg.items.length}`), cfg.render(cfg.items[i])));
    input.focus();
    if (!cfg.totalSeconds) { itemTimer?.stop(); itemTimer = countdown(timerEl, cfg.seconds, next); }
  };
  const finish = () => {
    if (done) return;
    done = true;
    itemTimer?.stop(); overall?.stop();
    for (let k = responses.length; k < cfg.items.length; k++) responses[k] = { item: cfg.items[k], text: '' };
    const scored = responses.map((r) => ({ ...r, fb: cfg.feedback(r.item, r.text) }));
    const attempted = scored.filter((r) => r.text).length;
    const avg = scored.reduce((n, r) => n + r.fb.score, 0) / scored.length;
    store.update((s) => { s.ssb[cfg.key].push({ id: uid(), date: new Date().toISOString(), attempted, total: scored.length, avg: Math.round(avg * 100) / 100, responses: scored.map((r) => ({ item: r.item, text: r.text.slice(0, 300) })) }); s.ssb[cfg.key] = s.ssb[cfg.key].slice(-30); });
    const olqCount = {};
    scored.forEach((r) => r.fb.olqs.forEach((o) => { olqCount[o] = (olqCount[o] || 0) + 1; }));
    root.replaceChildren(...kids(back(), pageTitle(`${cfg.title}: review`, `Attempted ${attempted} of ${scored.length}. Average quality score ${avg.toFixed(1)} / 3.`),
      card(h('h2', {}, 'Qualities visible in your responses'), Object.keys(olqCount).length ? list(Object.entries(olqCount).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`)) : h('p', { class: 'muted' }, 'Few OLQ signals detected. Make responses action-oriented.')),
      card(h('h2', {}, 'Each response'), scored.map((r) => details(`${r.fb.score >= 3 ? '✓' : r.fb.score === 0 ? '—' : '△'} ${r.item.length > 70 ? r.item.slice(0, 70) + '…' : r.item}`,
        h('p', {}, h('strong', {}, 'You wrote: '), r.text || '(blank)'),
        list(r.fb.notes),
        cfg.example?.(r.item) ? h('p', { class: 'small muted' }, `One possible response: ${cfg.example(r.item)}`) : null))),
      h('div', { class: 'row' }, link('Try again', `#/ssb/${cfg.key}?r=${Date.now()}`, 'btn primary'), link('AI coach', `#/coach?kind=${cfg.key}`, 'btn'))));
  };

  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); next(); } });

  const history = store.get().ssb[cfg.key].slice(-5).reverse();
  root.append(back(), pageTitle(cfg.title, cfg.intro), card(
    h('p', {}, 'Find a quiet spot. Once you start, the test runs like the real one.'),
    btn('Start test', () => {
      root.replaceChildren(...kids(h('div', { class: 'quiz-top' }, h('strong', {}, cfg.title), h('div', { class: 'row' }, cfg.totalSeconds ? overallEl : timerEl)), bar,
        card(stage, input, h('div', { class: 'row', style: { marginTop: '.75rem' } }, btn('Next (Enter)', next, 'primary small'), btn('End test', finish, 'small')))));
      if (cfg.totalSeconds) overall = countdown(overallEl, cfg.totalSeconds, finish);
      show();
    }, 'primary'),
    history.length ? h('div', {}, h('h3', {}, 'Recent sessions'), list(history.map((x) => `${fmtDate(x.date)}: attempted ${x.attempted}/${x.total}, quality ${x.avg}/3`))) : null,
  ));
  return root;
}

// TAT / PPDT: text prompt shown for "observe" seconds, then a writing window.
function storyTest({ store, onLeave }, cfg) {
  const root = h('div', {});
  const prompts = sample(PICTURE_PROMPTS, cfg.blankLast ? cfg.count - 1 : cfg.count);
  if (cfg.blankLast) prompts.push('BLANK SLIDE: write a story of your own choice, usually about your own positive goal.');
  const stories = [];
  let i = 0, t = null;
  onLeave(() => t?.stop());
  const timerEl = h('span', { class: 'timer' });

  const observe = () => {
    const p = prompts[i];
    root.replaceChildren(...kids(h('div', { class: 'quiz-top' }, h('strong', {}, `${cfg.title} ${i + 1}/${prompts.length}: observe`), timerEl),
      card(h('p', { class: 'small muted' }, 'The real test shows a hazy picture. Here, visualise this scene:'), h('p', { class: 'q-text' }, p))));
    t = countdown(timerEl, cfg.observe, write);
  };
  const write = () => {
    const ta = h('textarea', { 'aria-label': 'Your story', style: { minHeight: '14rem' }, maxlength: 3000 });
    const chars = cfg.characters ? h('input', { 'aria-label': 'Characters', placeholder: 'Characters, e.g. M/25/positive, F/22/neutral', maxlength: 200 }) : null;
    const save = () => {
      t?.stop();
      stories.push({ prompt: prompts[i], characters: chars?.value || '', text: ta.value.trim() });
      i++;
      if (i < prompts.length) observe(); else finish();
    };
    root.replaceChildren(...kids(h('div', { class: 'quiz-top' }, h('strong', {}, `${cfg.title} ${i + 1}/${prompts.length}: write`), timerEl),
      card(h('p', { class: 'small muted' }, prompts[i]), chars, ta, h('div', { class: 'row', style: { marginTop: '.5rem' } }, btn('Done →', save, 'primary small')))));
    ta.focus();
    t = countdown(timerEl, cfg.write, save);
  };
  const finish = () => {
    const scored = stories.map((s) => ({ ...s, fb: storyFeedback(s.text) }));
    store.update((st) => { st.ssb.tat.push({ id: uid(), date: new Date().toISOString(), kind: cfg.title, total: scored.length, attempted: scored.filter((x) => x.text).length, avg: Math.round((scored.reduce((n, x) => n + x.fb.score, 0) / scored.length) * 100) / 100, stories: scored.map(({ prompt, characters, text }) => ({ prompt, characters, text })) }); st.ssb.tat = st.ssb.tat.slice(-30); });
    root.replaceChildren(...kids(back(), pageTitle(`${cfg.title}: review`),
      scored.map((s, k) => card(h('h2', {}, `Story ${k + 1}`), h('p', { class: 'small muted' }, s.prompt), s.characters ? h('p', {}, `Characters: ${s.characters}`) : null, h('p', { style: { whiteSpace: 'pre-wrap' } }, s.text || '(blank)'), list(s.fb.notes), s.fb.olqs.length ? h('p', { class: 'small' }, `OLQs shown: ${s.fb.olqs.join(', ')}`) : null)),
      cfg.title === 'PPDT' ? card(h('h2', {}, 'Next: narration'), h('p', {}, 'Say your story aloud in 1 minute with a timer. Then practise defending it calmly in a group discussion.')) : null,
      h('div', { class: 'row' }, link('Try again', `#/ssb/${cfg.title.toLowerCase()}?r=${Date.now()}`, 'btn primary'), link('AI coach on a story', '#/coach?kind=tat', 'btn'))));
  };

  root.append(back(), pageTitle(cfg.title === 'PPDT' ? 'PPDT practice' : 'TAT practice', cfg.title === 'PPDT' ? GUIDES.ppdt.body.join(' ') : GUIDES.tat.body.join(' ')),
    card(h('p', {}, `${prompts.length} picture(s): ${cfg.observe} s to observe, ${cfg.write / 60} min to write each.`), btn('Start', observe, 'primary')));
  return root;
}

function tool(ctx) {
  const name = ctx.args[0];
  const fn = TOOLS[name];
  if (!fn) return card(h('h1', {}, 'Not found'), back());
  return fn(ctx);
}

export default { index, tool };
