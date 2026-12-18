// SSB / AFSB knowledge base and practice material.
// Procedures follow the widely documented 5-day SSB format. Boards revise
// details (timings, number of items) from time to time — the app shows a
// "verify with your call-up letter" note wherever that matters.

export const OLQS = [
  { factor: 'Factor I — Planning & Organising', items: [
    { name: 'Effective Intelligence', desc: 'Practical intelligence: solving everyday problems with whatever is available, not bookish IQ.' },
    { name: 'Reasoning Ability', desc: 'Grasping the essentials of a problem quickly and logically.' },
    { name: 'Organising Ability', desc: 'Arranging resources, people and time to achieve an aim.' },
    { name: 'Power of Expression', desc: 'Putting ideas across clearly and concisely, in speech and writing.' },
  ] },
  { factor: 'Factor II — Social Adjustment', items: [
    { name: 'Social Adaptability', desc: 'Adjusting to people and environments; getting along with all kinds of people.' },
    { name: 'Cooperation', desc: 'Working willingly with others towards a group aim.' },
    { name: 'Sense of Responsibility', desc: 'Doing what is expected without being told; owning your duties.' },
  ] },
  { factor: 'Factor III — Social Effectiveness', items: [
    { name: 'Initiative', desc: 'Starting action on your own in an unfamiliar situation.' },
    { name: 'Self-Confidence', desc: 'Faith in your own ability to face difficult or uncertain situations.' },
    { name: 'Speed of Decision', desc: 'Reaching workable decisions quickly.' },
    { name: 'Ability to Influence the Group', desc: 'Getting others to accept your ideas and act on them.' },
    { name: 'Liveliness', desc: 'A cheerful, energetic disposition that lifts the group.' },
  ] },
  { factor: 'Factor IV — Dynamic', items: [
    { name: 'Determination', desc: 'Sustained effort to reach a goal despite obstacles.' },
    { name: 'Courage', desc: 'Taking purposeful risks; moral and physical courage.' },
    { name: 'Stamina', desc: 'Physical and mental endurance under stress.' },
  ] },
];

export const SSB_PROCEDURE = [
  { day: 'Day 0 / Reporting', title: 'Arrival & documentation', points: [
    'Report at the railway station / board gate on the date and time in your call-up letter.',
    'Document check: original certificates, ID, photographs, call-up letter, admit card (see Documents checklist).',
    'Chest numbers are allotted; you fill in forms. Keep your PIQ (Personal Information Questionnaire) answers consistent with your documents.',
  ] },
  { day: 'Day 1', title: 'Stage I — Screening', points: [
    'Officer Intelligence Rating (OIR): verbal and non-verbal reasoning tests, typically two booklets of about 40–50 questions each, roughly 30 minutes per booklet.',
    'PP&DT (Picture Perception & Description Test): a hazy picture is shown for 30 seconds; you get about 1 minute to note the number, age, gender and mood of characters, and about 4 minutes to write a story.',
    'Group discussion of PPDT: each candidate narrates the story (≈1 minute), then the group discusses to reach a common story.',
    'Results are declared the same day. Screened-in candidates continue to Stage II; others return the same day.',
  ] },
  { day: 'Day 2', title: 'Psychological tests', points: [
    'TAT (Thematic Apperception Test): 11 pictures + 1 blank slide. Each picture shown for 30 seconds, 4 minutes to write a story.',
    'WAT (Word Association Test): 60 words, each shown for 15 seconds. Write the first meaningful sentence that comes to mind.',
    'SRT (Situation Reaction Test): 60 situations in 30 minutes. Write brief, practical reactions.',
    'SD (Self Description): 15 minutes. Write what your parents, teachers/employers, friends and you yourself think of you, and the qualities you want to develop.',
    'PIQ form is used heavily in the interview — some boards also conduct personal interviews from this day.',
  ] },
  { day: 'Day 3', title: 'GTO tasks — I', points: [
    'Group Discussion (two topics, ~20 minutes each).',
    'Group Planning Exercise (GPE / military planning): model explanation, 10 min individual written plan, then group discussion to reach a common plan.',
    'Progressive Group Task (PGT): 4 obstacles of increasing difficulty with helping material (plank, rope, balli/log, load).',
    'Half Group Task (HGT): like PGT with the group split in half — more chance to show yourself.',
    'Lecturette: pick 1 of 4 topics, 3 minutes preparation, 3 minutes talk to the group.',
    'Personal interviews continue in the evenings.',
  ] },
  { day: 'Day 4', title: 'GTO tasks — II', points: [
    'Individual Obstacles (IOT): 10 obstacles numbered 1–10 by points, 3 minutes total. Aim for a continuous, safe run; higher-numbered obstacles score more.',
    'Command Task: you are the commander; pick 2 subordinates to cross an obstacle. Tests planning, clarity of orders and handling of men.',
    'Final Group Task (FGT): one more group obstacle to see consistency.',
    'Group Obstacle Race / Snake Race (where conducted): group crosses obstacles carrying a "snake" (rope bundle) — teamwork and energy.',
  ] },
  { day: 'Day 5', title: 'Conference & results', points: [
    'Conference: you meet the full board (President, Psychologist, GTO, Interviewing Officer) in uniform/formals. Short questions like "How was your stay?" or "Would you like to try again?". Be honest and composed.',
    'Results are announced the same day. Recommended candidates usually stay on for medical examination (several days).',
  ] },
];

export const AFSB = {
  overview: 'The Air Force Selection Board (AFSB) follows the same psychological, GTO and interview framework as the Army/Navy SSB, with two important differences for flying-branch aspirants.',
  differences: [
    'Stage I (OIR + PPDT) is done on Day 1, often in a single long day; screened-out candidates leave the same day.',
    'Flying-branch candidates take the Computerised Pilot Selection System (CPSS), which replaced the older PABT. It is widely described as a once-in-a-lifetime test (fail it and you cannot opt for the flying branch again). Confirm the current rule in your notification, and do not take it casually.',
    'CPSS checks instrument comprehension and psychomotor coordination: reading cockpit-style instruments and tracking moving targets with a joystick and rudder pedals.',
    'AFSB also tests some ground-duty aspirants for branch-specific knowledge in the interview.',
    'Some sources report that flying-branch candidates can choose only certain boards (where CPSS is available). Follow the board choices offered on the AFCAT portal.',
  ],
  boards: [
    '1 AFSB — Dehradun', '2 AFSB — Mysuru', '3 AFSB — Gandhinagar', '4 AFSB — Varanasi', '5 AFSB — Guwahati',
  ],
  cpssTips: [
    'Practise instrument-reading: artificial horizon (attitude), heading indicator, altimeter, airspeed. Learn to read attitude from the horizon line and bank angle quickly.',
    'Train coordination with simple flight-sim or tracking games using a joystick — hand and foot working together.',
    'Sleep well before the CPSS day; fatigue degrades tracking performance more than anything else.',
    'Do not over-correct. Smooth, small inputs score better than jerky large ones.',
  ],
  ssbBoards: {
    Army: ['Prayagraj (Allahabad)', 'Bhopal', 'Bengaluru', 'Kapurthala'],
    Navy: ['Bengaluru', 'Bhopal', 'Coimbatore', 'Kolkata', 'Visakhapatnam'],
    'Air Force': ['Dehradun', 'Mysuru', 'Gandhinagar', 'Varanasi', 'Guwahati'],
  },
};

export const GUIDES = {
  oir: {
    title: 'OIR — Officer Intelligence Rating',
    body: [
      'OIR has verbal (series, coding, analogy, odd one out, directions, ranking, clocks) and non-verbal (figure series, mirror images, embedded figures, pattern completion) questions.',
      'Your OIR rating combined with PPDT decides screening. You do not need a perfect score; a consistently good one is enough.',
      'Speed matters: about 30–35 seconds per question. Skip and return.',
      'Use the OIR drill in this app daily — 20 questions in 10 minutes — and track accuracy.',
    ],
  },
  ppdt: {
    title: 'PPDT — Picture Perception & Description Test',
    body: [
      'Observe for 30 seconds: number of characters, their age, gender and mood, and the main object/action.',
      'In the character box, mark each character, e.g. M / 25 / Positive.',
      'Story structure: what led to the situation → what is happening now → what the outcome is. Keep it positive, realistic, and with a hero (often near your age) who acts.',
      'Group narration: speak clearly for about one minute. In the discussion, be firm but not aggressive; bring the group to a common story; do not shout.',
    ],
  },
  tat: {
    title: 'TAT — Thematic Apperception Test',
    body: [
      'Write a complete story for each picture (≈4 minutes). The hero should identify a problem, plan, act with others and achieve a realistic result.',
      'Show OLQs through actions, not adjectives. Instead of "he was courageous", write what he did.',
      'Avoid fantasy, crime-glorifying or tragic endings. Avoid making every story about the Army.',
      'Blank slide (12th picture): write a story you are comfortable with — usually your own positive goal.',
    ],
  },
  wat: {
    title: 'WAT — Word Association Test',
    body: [
      'Write the first positive, meaningful sentence that comes to mind in 15 seconds.',
      'Prefer observations and actions over advice/preaching ("should", "must") and over sweeping statements.',
      'Do not deny negative words — convert them constructively: FEAR → "Training helps overcome fear."',
      'Do not write "I" in every sentence. Do not leave blanks; if stuck, move on.',
    ],
  },
  srt: {
    title: 'SRT — Situation Reaction Test',
    body: [
      'Give a practical, complete reaction with an outcome: what you do first, what you do next, and the result.',
      'Prioritise life and safety, then duty, then personal matters.',
      'Write in short telegraphic phrases; aim to attempt 45–60 of 60 situations.',
      'Be realistic — no superhero reactions, and no passing the problem to others without doing your part.',
    ],
  },
  sd: {
    title: 'SD — Self Description',
    body: [
      'Five paragraphs: Parents\' opinion, Teachers\'/Employers\' opinion, Friends\' opinion, Your own opinion, Qualities you want to develop.',
      'Be honest and specific — include a weakness or two you are actually working on.',
      'Your SD must match your PIQ, TAT themes and interview answers. The board cross-checks everything.',
    ],
  },
  gto: {
    title: 'GTO tasks — how to perform',
    body: [
      'Group Discussion: speak early, speak relevantly, listen to others, and summarise. Facts help; shouting hurts.',
      'GPE: read the problem, note resources and timings, prioritise (life-threatening first), and write a clear plan with a timeline.',
      'PGT/HGT: know the rules — colour rule (red = out of bounds), rigidity rule, group rule, helping-material rule. Propose ideas, help others execute, keep going if an idea fails.',
      'IOT: walk the obstacles beforehand, plan a sequence, do not freeze — attempt every obstacle you can safely clear.',
      'Command Task: brief your subordinates clearly; take their suggestions; keep calm when the GTO adds restrictions.',
      'Lecturette: 3-minute structure — introduction (30s), 3 key points (2 min), conclusion (30s).',
    ],
  },
  interview: {
    title: 'Personal Interview',
    body: [
      'Typically 30–60 minutes with the President or Deputy President of the board.',
      'Expect rapid-fire questions: ~10 questions in one breath about family, education, friends, hobbies and achievements. Answer them in order.',
      'Know your PIQ thoroughly: every hobby, sport, achievement and responsibility you list can be probed.',
      'Know your service: ranks, training academies, regiments, aircraft, ships, recent operations, and why you want this specific service and branch.',
      'Be honest. "I don\'t know, sir" is far better than guessing.',
    ],
  },
};

// WAT practice words (common categories: positive, negative, neutral, military).
export const WAT_WORDS = [
  'Army', 'Fear', 'Attack', 'Mother', 'Fail', 'Lead', 'Friend', 'Death', 'Win', 'Team', 'Discipline', 'Danger', 'Help', 'Love', 'Enemy',
  'Hope', 'Duty', 'Defeat', 'Brave', 'Mistake', 'Dark', 'Weapon', 'Accident', 'Sacrifice', 'Honest', 'Society', 'Blood', 'Alone', 'Money', 'Nation',
  'Struggle', 'Cheat', 'Flag', 'Village', 'Sports', 'Girl', 'Officer', 'Nervous', 'Punish', 'Responsibility', 'Courage', 'Poor', 'Time', 'Plan', 'Quarrel',
  'Climb', 'Dream', 'Coward', 'Tension', 'Father', 'Kill', 'Victory', 'Crowd', 'Ambition', 'Lazy', 'Teacher', 'Corruption', 'Uniform', 'Night', 'Doubt',
  'Bribe', 'Smile', 'Border', 'Book', 'Hate', 'Patience', 'Obey', 'Risk', 'Calm', 'Unity', 'Jealous', 'River', 'Patrol', 'Fight', 'Health',
  'Exam', 'Rival', 'Wound', 'Leader', 'Trust', 'Hurdle', 'Brother', 'Rumour', 'Mountain', 'Pressure', 'Weak', 'Honour', 'Escape', 'Reward', 'Storm',
  'Faith', 'Lonely', 'Order', 'Sorrow', 'Initiative', 'Success', 'Anger', 'Sister', 'Plane', 'Ship', 'Rain', 'Fire', 'Children', 'Ego', 'Cooperate',
  'Problem', 'Gun', 'Medal', 'Dishonest', 'Hard work', 'Freedom', 'Terrorist', 'Nature', 'Rescue', 'Pain', 'Loyal', 'Mob', 'Senior', 'Junior', 'Goal',
];

// Model responses for some words — illustrative, not "correct answers".
export const WAT_EXAMPLES = {
  Fear: 'Proper training helps a soldier overcome fear.',
  Fail: 'Failure shows where to improve before the next attempt.',
  Death: 'Soldiers who lay down their lives are remembered forever.',
  Enemy: 'Vigilance along the border keeps the enemy in check.',
  Cheat: 'Hard-earned success needs no cheating.',
  Alone: 'A trained mind uses time alone for reflection and planning.',
  Bribe: 'Honest officers refuse bribes and report them.',
  Lazy: 'A fixed routine leaves no room for laziness.',
  Hate: 'Understanding the other side reduces hate.',
  Terrorist: 'Alert citizens help security forces track down terrorists.',
};

export const SRT_SITUATIONS = [
  'He was going to appear for an important exam when he saw an accident on the road.',
  'While travelling by train at night, he noticed two men trying to cut the chain of a fellow passenger\'s bag.',
  'He was made captain of a team that had lost all its previous matches.',
  'His friend asked him to help him copy in the exam.',
  'He reached the station and found that his wallet with the ticket had been stolen.',
  'While trekking, a member of his group twisted an ankle far from the base camp.',
  'Villagers were quarrelling over the use of a common well during a drought.',
  'His senior asked him to sign a false attendance register.',
  'A fire broke out in his neighbour\'s house while the family was away.',
  'He was given a task by his boss that he did not know how to do, with a tight deadline.',
  'On reaching the SSB centre he found he had left his original certificates at home.',
  'During a flood, his village was cut off and there was no communication.',
  'His younger brother started keeping bad company.',
  'He saw a child drowning in a canal while he was going for his interview.',
  'His team members refused to cooperate with him after he was made the leader.',
  'He was the only one who knew first aid when a co-passenger collapsed in a bus.',
  'His parents wanted him to join the family business but he wanted to join the forces.',
  'He found a bag full of money lying on a deserted road.',
  'While on a picnic, his friends planned to enter a restricted forest area.',
  'He was falsely accused of theft in his hostel.',
  'His college was planning a strike that he felt was unjustified.',
  'During a cricket match, a fight broke out between the two teams.',
  'His motorcycle broke down at night on a lonely road, 20 km from the town.',
  'He noticed a suspicious unattended bag at a crowded railway platform.',
  'He was asked to organise a blood donation camp in his college in a week.',
  'His friend was depressed after failing an important exam.',
  'A riot broke out in his locality.',
  'He was asked to deliver a speech at short notice in front of a large audience.',
  'He lost his way while trekking and it was getting dark.',
  'His sister was being harassed by some boys on her way to college.',
  'His village had no school and children were working in fields.',
  'He was selected for two jobs on the same day: a high-paying private job and a commission in the forces.',
  'During a group task, his idea was rejected by the group.',
  'While swimming with friends, he got a cramp in deep water.',
  'His examination centre was 100 km away and the buses were on strike.',
  'He was asked to lead a rescue team during an earthquake.',
  'His roommate was using drugs.',
  'His boss blamed him for a mistake made by someone else.',
  'He saw a snake entering his tent at a camp at night.',
  'He found that the funds of the club he managed were short by ₹5,000.',
  'He was put in charge of a group of NCC cadets who were indisciplined.',
  'A senior officer\'s order seemed wrong to him in the middle of an operation.',
  'He found a wounded dog on the road on a rainy night.',
  'He had only two days to prepare for a test he had forgotten about.',
  'His neighbour was being cheated by a fraud caller pretending to be a bank official.',
  'While he was driving, a pedestrian suddenly crossed and got hit by another vehicle ahead.',
  'He was offered a seat in a coaching institute by paying a "donation" to a clerk.',
  'He was in a crowded stadium when a stampede-like rush began.',
  'His parents fell ill at the same time his SSB call-up arrived.',
  'His team was losing a debate and the last speaker was absent.',
  'While on a boat, the boat started leaking in mid-river.',
  'His friend borrowed money and stopped answering calls.',
  'He found that a shopkeeper was selling expired medicines.',
  'During a long march, one of his teammates could not keep up.',
  'He was alone at home when thieves tried to break in at night.',
  'He saw an elderly man struggling to cross a busy road.',
  'His group lost the map while on a navigation exercise.',
  'He had to choose between his best friend\'s wedding and a national-level sports trial on the same day.',
  'He got lost in a new city with his phone battery dead.',
  'He saw someone throwing garbage into a river.',
];

// Text prompts for TAT / PPDT style practice (the actual tests use pictures).
export const PICTURE_PROMPTS = [
  'A hazy scene: a young man stands near a jeep on a hill road; a few people are gathered near a broken railing.',
  'Two people sit at a table with papers spread out; one points at a map.',
  'A boat near a riverbank; a few figures appear to be helping someone out of the water.',
  'A woman in a lab coat is looking into a microscope while a man stands behind her.',
  'A group of youngsters around a fallen tree blocking a village road.',
  'A boy stands at a door holding an envelope; an older person sits in the room.',
  'A person on a rooftop looking at dark clouds; people below are moving livestock.',
  'Three figures climbing a rocky slope with ropes.',
  'A crowd near a building with smoke coming out of a window.',
  'A young woman addressing a small group of villagers under a tree.',
  'A man fixing a tractor while another holds a toolbox.',
  'Two cadets helping a third over a wall.',
  'An elderly person sitting alone on a bench at a railway station.',
  'A doctor and a patient in a small rural clinic.',
  'A girl on a bicycle with a bag of books, looking at a signboard.',
  'Two people looking at a damaged bridge after a flood.',
  'A teacher and a student in an empty classroom after school.',
  'A football team huddled together in the rain.',
  'A person in a control room with screens, holding a phone.',
  'A family loading belongings onto a truck.',
];

export const INTERVIEW_QUESTIONS = {
  'Rapid fire (personal)': [
    'Tell me about yourself, your family, your education from Class 10 onwards with marks, your best friends and what you like and dislike about them, your hobbies, sports and achievements.',
    'Who are your best friends? Why are they your friends? What do you do together?',
    'Which subjects did you like and dislike? Why? Who was your favourite teacher?',
    'What does your father do? Mother? Siblings? Who are you closest to at home?',
    'What did you do in the last 6 months / since graduating?',
    'What are your strengths and weaknesses? What are you doing about the weaknesses?',
  ],
  'Motivation': [
    'Why do you want to join the Armed Forces?',
    'Why this service (Army/Navy/Air Force) and why this branch?',
    'If not selected, what will you do?',
    'What will you do if you are recommended but get a private job offer with a higher salary?',
    'Have you attempted SSB before? What did you learn and what have you improved since?',
    'Which other careers have you applied for?',
    'What do you know about the training at the academy?',
  ],
  'Situational': [
    'You are on leave and your unit calls you back urgently while a family function is on. What do you do?',
    'Your best friend is caught cheating in an exam. What will you do?',
    'You are leading a team and two members are not getting along. How do you handle it?',
    'Describe a situation where you failed and how you responded.',
    'Tell me about a time you took initiative without being asked.',
    'Describe a time you had to convince a group to accept your idea.',
  ],
  'Service knowledge': [
    'Name the three service chiefs and the Chief of Defence Staff (keep this updated).',
    'What is the rank structure of officers in your chosen service, with equivalents in other services?',
    'Name a few regiments/aircraft/ships and something notable about each.',
    'What do you know about the 1971 war / Kargil conflict?',
    'What are the Param Vir Chakra and Ashoka Chakra? Name some recipients.',
    'What is the role of the Air Force / Navy / Army in disaster relief?',
    'What is Agniveer / the Agnipath scheme? (Know the basics and keep it current.)',
  ],
  'Current affairs & awareness': [
    'What are the major security challenges facing India today?',
    'What are India\'s relations like with its neighbours?',
    'What is in the news about defence indigenisation (Atmanirbhar Bharat in defence)?',
    'What is your view on women in combat roles?',
    'Tell me three national and three international news items from this week.',
  ],
  'Hobbies & PIQ probes': [
    'You wrote reading as a hobby. Which was the last book you read? Who wrote it? What did you learn?',
    'You play football. What position? What are the rules for offside? Name the last tournament you played.',
    'You were NCC cadet / class representative. What exactly did you do? Give an example.',
    'Explain your final year project in simple terms.',
  ],
};

export const LECTURETTE_TOPICS = [
  'Women in the Armed Forces', 'Cyber warfare', 'Make in India in defence', 'Climate change and national security', 'Role of youth in nation building',
  'Social media: boon or bane', 'Disaster management in India', 'India\'s space programme', 'Drones in modern warfare', 'Artificial intelligence and jobs',
  'Indian Ocean and its strategic importance', 'Terrorism and its solutions', 'Digital India', 'Education system in India', 'Road safety',
  'Water scarcity', 'Sports culture in India', 'Swachh Bharat Abhiyan', 'Startups in India', 'Population: asset or liability',
  'Electric vehicles', 'India–China relations', 'Ethics in public life', 'Renewable energy', 'Leadership lessons from history',
  'Nuclear energy', 'Indian Navy: Blue water force', 'Rural healthcare', 'Brain drain', 'Fake news',
  'Mental health awareness', 'Self-reliance in defence', 'Tourism in India', 'Wildlife conservation', 'Pollution in cities',
  'Corruption', 'NCC and its role', 'Online education', 'Hypersonic weapons', 'Siachen: the highest battlefield',
];

export const GD_TOPICS = [
  'Should military training be compulsory for all youth?', 'Social media does more harm than good to youth', 'Is India ready to be a global superpower?',
  'Reservation should be based on economic criteria', 'Electric vehicles are the future of transport in India', 'Online education can replace classroom teaching',
  'Women should be allowed in all combat roles', 'Cricket overshadows other sports in India', 'Hosting the Olympics would benefit India',
  'Artificial intelligence: threat or opportunity?', 'Is democracy the best form of government for India?', 'Privatisation of public sector units',
  'Brain drain is a serious problem for India', 'Should there be a uniform civil code?', 'Joint family vs nuclear family',
  'Ban on single-use plastic', 'Should voting be compulsory?', 'Agnipath scheme: merits and concerns',
];

export const DOCUMENTS = [
  'SSB call-up letter (and the online reporting confirmation, if any)',
  'Admit card / application printout for the exam (CDS/AFCAT)',
  'Class 10 certificate (proof of date of birth) — original + attested copies',
  'Class 12 marksheet and certificate — original + copies',
  'Graduation degree / provisional certificate and all semester marksheets — original + copies (final-year candidates: bonafide certificate from college)',
  'Government photo ID (Aadhaar / passport / driving licence)',
  '20 or more recent passport-size photographs (as specified)',
  'NCC certificate (if applicable)',
  'CPL or flying-hours certificate (if claiming CPL relaxation for AFA)',
  'Caste / domicile certificates only if specifically asked for',
  'Travel tickets (for TA claims if applicable)',
];

export const PACKING = [
  'Two formal shirts and trousers, one pair of formal shoes, tie (for conference)',
  'Sports kit: two sets of white/plain sports T-shirts and shorts/track pants, sports shoes, socks',
  'Blue/black ballpoint pens, pencils, eraser, sharpener',
  'Toiletries, small first-aid kit, sunscreen, towel',
  'Watch (analog preferred) — useful for timing in GTO and lecturette',
  'Notebook for writing down your daily reflections',
  'Copy of your filled PIQ / application for revision',
];

export const MEDICAL_BASICS = [
  'Medical standards differ by service, branch and entry; always follow the current notification and the services\' published medical standards.',
  'Common rejection causes that are often correctable beforehand: overweight/underweight, earwax, deviated nasal septum, gynaecomastia, varicocele, hydrocele, piles, tonsillitis, dental issues, flat foot, knock knees.',
  'Visual standards are strictest for the Flying branch. If you have had laser eye surgery, check the current eligibility rules.',
  'Tattoos: generally permitted only on the inner forearm / back of the hand (and specific tribal exceptions); check current rules.',
  'Get a basic check-up (eyes, ENT, dental, BMI) 2–3 months before the SSB so there is time to fix minor issues.',
];
