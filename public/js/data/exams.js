// Exam reference data for CDS (UPSC) and AFCAT (IAF).
// Figures reflect the pattern of recent notifications. Rules change: the app
// always tells the user to confirm against the current official notification.

export const OFFICIAL_LINKS = {
  upscPapers: 'https://upsc.gov.in/examinations/previous-question-papers',
  upscHome: 'https://upsc.gov.in',
  upscApply: 'https://upsconline.gov.in',
  afcatPortal: 'https://afcat.cdac.in',
  iafCareers: 'https://careerindianairforce.cdac.in',
  armyJoin: 'https://joinindianarmy.nic.in',
  navyJoin: 'https://www.joinindiannavy.gov.in',
};

export const EXAMS = {
  cds: {
    id: 'cds',
    name: 'CDS',
    fullName: 'Combined Defence Services Examination',
    conductedBy: 'Union Public Service Commission (UPSC)',
    frequency: 'Twice a year: CDS I (notification ~Dec, exam ~Apr) and CDS II (notification ~May, exam ~Sep).',
    academies: [
      { code: 'IMA', name: 'Indian Military Academy, Dehradun', education: 'Graduation from a recognised university', age: 'Typically 19–24 years, unmarried' },
      { code: 'INA', name: 'Indian Naval Academy, Ezhimala', education: 'B.E./B.Tech from a recognised institution', age: 'Typically 19–24 years, unmarried' },
      { code: 'AFA', name: 'Air Force Academy, Dundigal (Hyderabad)', education: 'Graduation with Physics & Maths at 10+2, or B.E./B.Tech', age: 'Typically 20–24 years (up to 26 with a valid CPL)' },
      { code: 'OTA', name: 'Officers Training Academy, Chennai (SSC)', education: 'Graduation from a recognised university', age: 'Typically 19–25 years' },
    ],
    pattern: [
      { paper: 'English', questions: 120, marks: 100, minutes: 120, for: 'IMA / INA / AFA / OTA' },
      { paper: 'General Knowledge', questions: 120, marks: 100, minutes: 120, for: 'IMA / INA / AFA / OTA' },
      { paper: 'Elementary Mathematics', questions: 100, marks: 100, minutes: 120, for: 'IMA / INA / AFA only' },
    ],
    marking: 'Objective, multiple choice. One-third of the marks for a question are deducted for each wrong answer. Unanswered = 0.',
    totals: 'Written: 300 (IMA/INA/AFA) or 200 (OTA). SSB Interview: 300 (IMA/INA/AFA) or 200 (OTA).',
    syllabus: {
      English: ['Reading comprehension', 'Spotting errors', 'Sentence improvement', 'Ordering of words / sentences (para jumbles)', 'Synonyms & antonyms', 'Idioms & phrases', 'Fill in the blanks / cloze test', 'One-word substitution', 'Active & passive voice', 'Direct & indirect speech'],
      'General Knowledge': ['Indian history & national movement', 'Indian & world geography', 'Indian polity & constitution', 'Economy', 'Physics', 'Chemistry', 'Biology', 'Environment & ecology', 'Defence & military affairs', 'Current affairs (last 12 months)', 'Sports, awards, books, important days'],
      'Elementary Mathematics': ['Number system, HCF & LCM', 'Simplification, decimals, fractions, square roots', 'Percentage, profit & loss, discount', 'Simple & compound interest', 'Ratio, proportion, partnership, averages', 'Time & work, pipes & cisterns', 'Time, speed & distance, boats & trains', 'Algebra: identities, factorisation, linear & quadratic equations, inequalities', 'Logarithms & indices', 'Trigonometry: ratios, identities, heights & distances', 'Geometry: lines, triangles, circles, quadrilaterals', 'Mensuration: area, surface area & volume', 'Statistics: mean, median, mode, data interpretation'],
    },
    strategy: [
      'English and GK decide merit for OTA; for IMA/INA/AFA Maths is the biggest scorer — aim for 70+ correct.',
      'Solve at least 5 full previous-year papers under a strict 2-hour timer before the exam.',
      'Do not attempt 50:50 guesses blindly — with −1/3 negative marking, eliminate at least two options first.',
      'Revise static GK (polity, history, geography) daily in short bursts; current affairs weekly.',
      'Read one editorial daily and note 10 new words with usage — this feeds both English and the SSB.',
    ],
  },
  afcat: {
    id: 'afcat',
    name: 'AFCAT',
    fullName: 'Air Force Common Admission Test',
    conductedBy: 'Indian Air Force',
    frequency: 'Twice a year: AFCAT 1 (exam ~Feb) and AFCAT 2 (exam ~Aug). Online computer-based test.',
    academies: [
      { code: 'Flying', name: 'Flying Branch (SSC)', education: 'Graduation with Physics & Maths at 10+2 (min. 50%), or B.E./B.Tech', age: 'Typically 20–24 years' },
      { code: 'GD(T)', name: 'Ground Duty (Technical): AE(L), AE(M)', education: 'B.E./B.Tech in relevant disciplines', age: 'Typically 20–26 years' },
      { code: 'GD(NT)', name: 'Ground Duty (Non-Technical): Admin, Logistics, Accounts, Education, Meteorology', education: 'Graduation / PG as per branch', age: 'Typically 20–26 years' },
    ],
    pattern: [
      { paper: 'AFCAT (all branches)', questions: 100, marks: 300, minutes: 120, for: 'General Awareness, Verbal Ability in English, Numerical Ability, Reasoning & Military Aptitude' },
      { paper: 'EKT (Engineering Knowledge Test)', questions: 50, marks: 150, minutes: 45, for: 'Ground Duty (Technical) only — sources disagree on whether EKT is still held with AFCAT; check the current notification' },
    ],
    marking: '+3 for each correct answer, −1 for each wrong answer, 0 for unattempted.',
    totals: 'AFCAT: 300 marks (+150 EKT for technical). Shortlisted candidates go to an Air Force Selection Board (AFSB).',
    syllabus: {
      'General Awareness': ['History', 'Geography', 'Civics & polity', 'Basic science', 'Defence', 'Sports', 'Art & culture', 'Current affairs', 'Environment'],
      'Verbal Ability in English': ['Comprehension', 'Error detection', 'Sentence completion', 'Synonyms & antonyms', 'Idioms & phrases', 'Vocabulary testing', 'Cloze test'],
      'Numerical Ability': ['Decimals & fractions', 'Simplification', 'Average', 'Ratio & proportion', 'Percentage', 'Profit & loss', 'Simple interest', 'Time & work', 'Time & distance'],
      'Reasoning & Military Aptitude': ['Verbal skills (series, analogy, coding-decoding, odd one out)', 'Spatial ability', 'Figure series & completion', 'Mirror & water images', 'Embedded figures', 'Dot situation', 'Paper folding & cutting'],
    },
    strategy: [
      'AFCAT is a speed test: 100 questions in 120 minutes. Practise sectional sets of 25 in 25 minutes.',
      'Numerical Ability is small but high-accuracy — every question you get right is +3, every slip costs −1.',
      'Reasoning (spatial) is the most practice-dependent section: do 20 figure questions daily for 6 weeks.',
      'Static GK repeats themes (dances, festivals, rivers, IAF history, aircraft) — keep a one-page sheet for each.',
      'Attempt only when reasonably sure: at +3/−1, a pure 1-in-4 guess has zero expected value.',
    ],
  },
};

// The "last 10 years" archive. The app does NOT bundle third-party scans:
// each entry points to the official source, and the user can attach their own
// copy (PDF link) and log attempts/scores against it.
export function buildPaperArchive(fromYear = 2017, toYear = 2026) {
  const list = [];
  for (let y = toYear; y >= fromYear; y--) {
    for (const n of ['I', 'II']) {
      list.push({
        id: `cds-${y}-${n}`,
        exam: 'cds',
        title: `CDS ${n} ${y}`,
        year: y,
        papers: ['English', 'General Knowledge', 'Elementary Mathematics'],
        source: OFFICIAL_LINKS.upscPapers,
        sourceNote: 'Official question papers are published by UPSC on its "Previous Question Papers" page, usually a few months after the exam. Answer keys are published after the final result.',
      });
    }
    for (const n of ['1', '2']) {
      list.push({
        id: `afcat-${y}-${n}`,
        exam: 'afcat',
        title: `AFCAT ${n} ${y}`,
        year: y,
        papers: ['AFCAT (General Awareness, Verbal, Numerical, Reasoning & Military Aptitude)'],
        source: OFFICIAL_LINKS.afcatPortal,
        sourceNote: 'The IAF publishes sample/mock tests on the AFCAT portal. Full past AFCAT papers in circulation are memory-based reconstructions by coaching institutes, not official papers — treat answer keys with care.',
      });
    }
  }
  return list;
}
