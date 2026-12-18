// Official UPSC documents for the Combined Defence Services Examination.
// Collected from upsc.gov.in ("Previous Question Papers", "Archived question
// papers" and "Archived cut-off marks") on 16 Dec 2026. We LINK to the official
// PDFs; we do not copy their content. UPSC's copyright policy allows
// reproduction only with permission, while hyperlinking is permitted.
// Many papers are large scanned PDFs (15–45 MB): open them on Wi-Fi.

export const CDS_PAPER_SOURCE = 'https://www.upsc.gov.in/examinations/previous-question-papers';
export const CDS_ARCHIVE_SOURCE = 'https://www.upsc.gov.in/archived-exam-documents/question-papers/';
export const CDS_CUTOFF_SOURCE = 'https://www.upsc.gov.in/archived-exam-documents/cut-off-marks/';
export const UPSC_ANSWER_KEYS = 'https://www.upsc.gov.in/recruitment-tests/answer-keys/';

// [sitting, English PDF, General Knowledge PDF, Elementary Mathematics PDF, sizes]
const RAW = [
  ['2017-I', 'https://www.upsc.gov.in/uploads/2026/07/english-21.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-27.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-18.pdf', '10.0 MB / 20.2 MB / 12.3 MB'],
  ['2017-II', 'https://www.upsc.gov.in/uploads/2026/07/english-19.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-26.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-17.pdf', '13.2 MB / 23.5 MB / 15.8 MB'],
  ['2018-I', 'https://www.upsc.gov.in/uploads/2026/07/english-18.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-24.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-16.pdf', '11.9 MB / 6.1 MB / 20.8 MB'],
  ['2018-II', 'https://www.upsc.gov.in/uploads/2026/07/english-17.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-23.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-15.pdf', '11.1 MB / 19.7 MB / 16.0 MB'],
  ['2019-I', 'https://www.upsc.gov.in/uploads/2026/07/english-15.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-21.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-14.pdf', '2.8 MB / 4.2 MB / 2.9 MB'],
  ['2019-II', 'https://www.upsc.gov.in/uploads/2026/07/english-14.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-20.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-13.pdf', '0.6 MB / 1.0 MB / 1.2 MB'],
  ['2020-I', 'https://www.upsc.gov.in/uploads/2026/10/CDS_I_2020_ENGLISH.pdf', 'https://www.upsc.gov.in/uploads/2026/10/CDS_I_2020_GK.pdf', 'https://www.upsc.gov.in/uploads/2026/10/CDS_I_2020_EL_MATHS.pdf', '15.2 MB / 26.5 MB / 24.2 MB'],
  ['2020-II', 'https://www.upsc.gov.in/uploads/2026/07/english-12-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-17-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-11-1.pdf', '1.0 MB / 1.2 MB / 1.0 MB'],
  ['2021-I', 'https://www.upsc.gov.in/uploads/2026/07/english-11-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-15-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-10-1.pdf', '1.9 MB / 3.4 MB / 3.2 MB'],
  ['2021-II', 'https://www.upsc.gov.in/uploads/2026/07/english-10-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-14-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-9-1.pdf', '14.9 MB / 26.0 MB / 20.1 MB'],
  ['2022-I', 'https://www.upsc.gov.in/uploads/2026/07/general-english-9.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-12.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-8.pdf', '15.6 MB / 29.7 MB / 20.1 MB'],
  ['2022-II', 'https://www.upsc.gov.in/uploads/2026/07/english-8-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-11-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-7-1.pdf', '16.9 MB / 27.2 MB / 26.2 MB'],
  ['2023-I', 'https://www.upsc.gov.in/uploads/2026/07/english-7-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-9-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-6-1.pdf', '14.1 MB / 24.8 MB / 17.0 MB'],
  ['2023-II', 'https://www.upsc.gov.in/uploads/2026/07/english-6-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-8-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-5-1.pdf', '20.5 MB / 29.2 MB / 18.2 MB'],
  ['2024-I', 'https://www.upsc.gov.in/uploads/2026/07/english-4-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-6-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-4-1.pdf', '16.3 MB / 26.6 MB / 22.5 MB'],
  ['2024-II', 'https://www.upsc.gov.in/uploads/2026/07/english-3-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-5-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-3-1.pdf', '15.0 MB / 26.7 MB / 28.5 MB'],
  ['2025-I', 'https://www.upsc.gov.in/uploads/2026/07/english-2-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-3-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-2-1.pdf', '20.0 MB / 25.5 MB / 19.4 MB'],
  ['2025-II', 'https://www.upsc.gov.in/uploads/2026/07/english-1-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/general-knowledge-2-1.pdf', 'https://www.upsc.gov.in/uploads/2026/07/elementary-mathematics-1-1.pdf', '14.5 MB / 24.2 MB / 22.4 MB'],
  ['2026-I', 'https://www.upsc.gov.in/uploads/2026/07/QP-CDS-I-26-ENGLISH-130426.pdf', 'https://www.upsc.gov.in/uploads/2026/07/QP-CDS-I-26-GENERAL-KNOWLEDGE-130426.pdf', 'https://www.upsc.gov.in/uploads/2026/07/QP-CDS-I-26-ELEMENTARY-MATHEMATICS-130426.pdf', '14.7 MB / 30.9 MB / 30.1 MB'],
  ['2026-II', 'https://www.upsc.gov.in/uploads/2026/09/QP-CDSE-II-26-ENGLISH-140926.pdf', 'https://www.upsc.gov.in/uploads/2026/09/QP-CDSE-II-26-GENERAL-KNOWLEDGE-140926.pdf', 'https://www.upsc.gov.in/uploads/2026/09/QP-CDSE-II-26-ELEMENTARY-MATHEMATICS-140926.pdf', '24.8 MB / 45.6 MB / 26.8 MB'],
];

// The three CDS written papers: questions, marks and time are from the UPSC notification.
export const CDS_PAPERS = {
  english: { label: 'English', questions: 120, marks: 100, minutes: 120 },
  gk: { label: 'General Knowledge', questions: 120, marks: 100, minutes: 120 },
  maths: { label: 'Elementary Mathematics', questions: 100, marks: 100, minutes: 120 },
};

// { 'cds-2024-II': { sitting: '2024-II', english: url, gk: url, maths: url, sizes } }
export const CDS_OFFICIAL = Object.fromEntries(RAW.map(([sitting, english, gk, maths, sizes]) => {
  const [year, n] = sitting.split('-');
  return [`cds-${year}-${n}`, { sitting, year: Number(year), n, english, gk, maths, sizes }];
}));

// Official CDS cut-offs. written = marks of the last candidate qualified in the
// written exam (IMA/INA/AFA out of 300; OTA out of 200). final = aggregate of
// the last recommended candidate after SSB (out of 600 / 400). Every sitting
// also needs a minimum of 20% in each paper. Values are copied by hand from the
// official UPSC "Recommendation Details and Cut-Off Marks" PDFs listed in
// CUTOFF_DOCS; 2024-I and 2025-I are scanned images and were not transcribed.
export const CDS_CUTOFFS = [
  { sitting: '2018-I', IMA: [118, 240], INA: [98, 225], AFA: [138, 279], OTAM: [69, 154], OTAW: [69, 150] },
  { sitting: '2018-II', IMA: [116, 242], INA: [102, 228], AFA: [131, 253], OTAM: [80, 162], OTAW: [80, 163] },
  { sitting: '2019-I', IMA: [116, 242], INA: [105, 233], AFA: [129, 264], OTAM: [78, 160], OTAW: [78, 162] },
  { sitting: '2019-II', IMA: [134, 258], INA: [122, 245], AFA: [148, 272], OTAM: [95, 176], OTAW: [95, 179] },
  { sitting: '2020-I', IMA: [130, 250], INA: [118, 242], AFA: [143, 274], OTAM: [93, 173], OTAW: [93, 177] },
  { sitting: '2020-II', IMA: [139, 263], INA: [134, 257], AFA: [152, 279], OTAM: [97, 179], OTAW: [97, 178] },
  { sitting: '2021-I', IMA: [145, 268], INA: [136, 260], AFA: [158, 281], OTAM: [107, 189], OTAW: [107, 191] },
  { sitting: '2021-II', IMA: [138, 263], INA: [132, 256], AFA: [148, 270], OTAM: [102, 183], OTAW: [102, 184] },
  { sitting: '2022-I', IMA: [136, 258], INA: [128, 256], AFA: [147, 269], OTAM: [100, 181], OTAW: [100, 184] },
  { sitting: '2022-II', IMA: [126, 249], INA: [118, 248], AFA: [136, 258], OTAM: [98, 180], OTAW: [98, 179] },
  { sitting: '2023-I', IMA: [132, 257], INA: [122, 247], AFA: [142, 266], OTAM: [101, 181], OTAW: [101, 184] },
  { sitting: '2023-II', IMA: [127, 250], INA: [110, 237], AFA: [136, 259], OTAM: [104, 185], OTAW: [104, 188] },
  { sitting: '2024-II', IMA: [117, 241], INA: [90, 220], AFA: [126, 248], OTAM: [81, 161], OTAW: [81, 166] },
  { sitting: '2025-II', IMA: [124.11, 249.61], INA: [109.23, 238.5], AFA: [132.51, 263.67], OTAM: [80.01, 162.84], OTAW: [98.06, 193.01] },
];

export const CUTOFF_DOCS = {
  '2018-I': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-i-2018-1.pdf',
  '2018-II': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-ii-2018-1.pdf',
  '2019-I': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-i-2019-1.pdf',
  '2019-II': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-ii-2019-1.pdf',
  '2020-I': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-i-2020-1.pdf',
  '2020-II': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-ii-2020-1.pdf',
  '2021-I': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-i-2021-1.pdf',
  '2021-II': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-ii-2021-1.pdf',
  '2022-I': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-i-2022-1.pdf',
  '2022-II': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-ii-2022-1.pdf',
  '2023-I': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-i-2023-1.pdf',
  '2023-II': 'https://www.upsc.gov.in/uploads/2026/07/combined-defence-services-examination-ii-2023-1.pdf',
  '2024-II': 'https://www.upsc.gov.in/uploads/2026/07/CDS_II_2024_CutOffMks_Hn_02062025.pdf',
  '2025-II': 'https://www.upsc.gov.in/uploads/2026/08/Cut-Off-Marks_CDS_II_2025_Eng_14082026.pdf',
};

export const ACADEMIES = {
  IMA: { label: 'IMA (Army)', papers: 3, max: 300 },
  INA: { label: 'INA (Navy)', papers: 3, max: 300 },
  AFA: { label: 'AFA (Air Force)', papers: 3, max: 300 },
  OTAM: { label: 'OTA (Men)', papers: 2, max: 200 },
  OTAW: { label: 'OTA (Women)', papers: 2, max: 200 },
};

// Average written cut-off over the last n sittings with data.
export function recentCutoff(academy, n = 4) {
  const rows = CDS_CUTOFFS.slice(-n);
  const v = rows.reduce((s, r) => s + r[academy][0], 0) / rows.length;
  return Math.round(v * 10) / 10;
}

// Where a candidate stands: given marks per paper (each out of 100; maths may
// be null for OTA), compare the total with each academy's recent cut-off.
export function whereYouStand({ english = null, gk = null, maths = null }, n = 4) {
  const out = [];
  for (const [id, a] of Object.entries(ACADEMIES)) {
    const parts = a.papers === 3 ? [english, gk, maths] : [english, gk];
    const known = parts.filter((x) => x != null);
    if (!known.length) continue;
    // Missing papers are projected at the average of the known ones.
    const avg = known.reduce((s, x) => s + x, 0) / known.length;
    const total = known.reduce((s, x) => s + x, 0) + avg * (parts.length - known.length);
    const cut = recentCutoff(id, n);
    const minOk = known.every((x) => x >= 20);
    out.push({ id, label: a.label, max: a.max, total: Math.round(total * 10) / 10, cutoff: cut, gap: Math.round((total - cut) * 10) / 10, projected: known.length < parts.length, minOk });
  }
  return out;
}

// Parse an answer key typed or pasted by the user: "1-B 2-C", "BCAD…", "b,c,a".
// X, - or * marks a question the official key shows as dropped; dropped
// questions are left out of the score.
// Read an answer key pasted or typed by the user. Accepts:
//  • UPSC's table with all four booklet series per question
//    ("1 C B A D" or "1 (c) (b) (a) (d)") → the column for `series` is used;
//  • numbered answers ("1-b 2-d", "1) b", "1. (b)", "Q1 B");
//  • a plain string of letters ("BDAC…").
// X or * marks a question UPSC dropped. Returns an array of n entries:
// 0–3 (a–d), 'X' (dropped) or null (not found). `format` says which form was read.
const L = '[(\\[]?([ABCDX*])[)\\]]?(?![A-Z])';
export function parseKey(text, n, series = 'A') {
  const s = String(text || '').toUpperCase();
  const key = new Array(n).fill(null);
  const val = (ch) => (ch === 'X' || ch === '*' ? 'X' : 'ABCD'.indexOf(ch));
  const col = Math.max(0, 'ABCD'.indexOf(String(series).toUpperCase()));
  const table = [...s.matchAll(new RegExp(`(?<![0-9])(\\d{1,3})\\s*[).:\\-–]?\\s*${L}\\s*${L}\\s*${L}\\s*${L}`, 'g'))];
  if (table.length >= Math.min(3, n)) {
    for (const m of table) { const i = Number(m[1]) - 1; if (i >= 0 && i < n) key[i] = val(m[2 + col]); }
    key.format = 'table';
    return key;
  }
  const pairs = [...s.matchAll(new RegExp(`(?<![0-9])(\\d{1,3})\\s*[).:\\-–]?\\s*${L}`, 'g'))];
  if (pairs.length) {
    for (const [, num, ch] of pairs) { const i = Number(num) - 1; if (i >= 0 && i < n) key[i] = val(ch); }
    key.format = 'numbered';
    return key;
  }
  const letters = s.replace(/[^ABCDX*]/g, '').split('');
  letters.slice(0, n).forEach((ch, i) => { key[i] = val(ch); });
  key.format = 'letters';
  return key;
}

// Score an official-paper attempt with CDS marking: each paper is 100 marks;
// a wrong answer costs one third of that question's marks.
export function scoreOmr(answers, key, marks = 100) {
  const n = answers.length;
  const per = marks / n;
  let correct = 0, wrong = 0, skipped = 0, dropped = 0, unkeyed = 0;
  answers.forEach((a, i) => {
    const k = key[i];
    if (k === 'X') { dropped++; return; }
    if (k == null) { unkeyed++; return; }
    if (a == null) skipped++;
    else if (a === k) correct++;
    else wrong++;
  });
  const score = Math.round((correct - wrong / 3) * per * 100) / 100;
  return { correct, wrong, skipped, dropped, unkeyed, score, max: marks };
}
