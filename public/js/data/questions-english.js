// Original practice questions in the style of CDS / AFCAT English.
// These are NOT copied from past papers. a = index of the correct option.
const S = 'English';
const q = (id, topic, text, options, a, explanation) => ({ id: `en-${id}`, subject: S, topic, q: text, options, a, explanation, exams: ['cds', 'afcat'] });

export default [
  // Synonyms
  q(1, 'Synonyms', 'Choose the word closest in meaning to ABATE.', ['Increase', 'Subside', 'Abandon', 'Provoke'], 1, '"Abate" means to become less intense — subside.'),
  q(2, 'Synonyms', 'Choose the word closest in meaning to CANDID.', ['Frank', 'Sweet', 'Secretive', 'Proud'], 0, '"Candid" means truthful and straightforward — frank.'),
  q(3, 'Synonyms', 'Choose the word closest in meaning to METICULOUS.', ['Careless', 'Hurried', 'Painstaking', 'Generous'], 2, '"Meticulous" means showing great attention to detail — painstaking.'),
  q(4, 'Synonyms', 'Choose the word closest in meaning to TENACIOUS.', ['Weak', 'Persistent', 'Tense', 'Timid'], 1, '"Tenacious" means holding firmly to a purpose — persistent.'),
  q(5, 'Synonyms', 'Choose the word closest in meaning to AUDACIOUS.', ['Bold', 'Audible', 'Cautious', 'Lazy'], 0, '"Audacious" means willing to take bold risks.'),
  q(6, 'Synonyms', 'Choose the word closest in meaning to PRUDENT.', ['Reckless', 'Wise', 'Proud', 'Rude'], 1, '"Prudent" means acting with care and good judgement — wise.'),
  q(7, 'Synonyms', 'Choose the word closest in meaning to EPHEMERAL.', ['Eternal', 'Short-lived', 'Ethereal', 'Massive'], 1, '"Ephemeral" means lasting a very short time.'),
  q(8, 'Synonyms', 'Choose the word closest in meaning to VIGILANT.', ['Watchful', 'Violent', 'Vague', 'Sleepy'], 0, '"Vigilant" means keeping careful watch.'),
  // Antonyms
  q(9, 'Antonyms', 'Choose the word opposite in meaning to OBSCURE.', ['Dark', 'Hidden', 'Clear', 'Vague'], 2, '"Obscure" = not clear; opposite is clear.'),
  q(10, 'Antonyms', 'Choose the word opposite in meaning to FRUGAL.', ['Thrifty', 'Extravagant', 'Poor', 'Careful'], 1, '"Frugal" = economical; opposite is extravagant.'),
  q(11, 'Antonyms', 'Choose the word opposite in meaning to COWARDICE.', ['Fear', 'Valour', 'Weakness', 'Panic'], 1, 'The opposite of cowardice is valour (bravery).'),
  q(12, 'Antonyms', 'Choose the word opposite in meaning to HOSTILE.', ['Friendly', 'Angry', 'Aggressive', 'Opposed'], 0, '"Hostile" = unfriendly; opposite is friendly.'),
  q(13, 'Antonyms', 'Choose the word opposite in meaning to TRANSPARENT.', ['Clear', 'Opaque', 'Obvious', 'Thin'], 1, 'Opaque means not allowing light through — the opposite of transparent.'),
  q(14, 'Antonyms', 'Choose the word opposite in meaning to MAGNIFY.', ['Enlarge', 'Diminish', 'Expand', 'Praise'], 1, 'To magnify is to enlarge; diminish is to make smaller.'),
  q(15, 'Antonyms', 'Choose the word opposite in meaning to ARTIFICIAL.', ['Natural', 'Fake', 'Synthetic', 'Artistic'], 0, 'Artificial is man-made; the opposite is natural.'),
  // Idioms
  q(16, 'Idioms & phrases', 'What does the idiom "to bite the bullet" mean?', ['To get injured', 'To face a difficult situation bravely', 'To speak angrily', 'To eat quickly'], 1, 'To bite the bullet is to endure something unpleasant with courage.'),
  q(17, 'Idioms & phrases', 'What does "a blessing in disguise" mean?', ['A hidden curse', 'Something good that seemed bad at first', 'A religious ceremony', 'A secret gift'], 1, 'Something that seems unfortunate but turns out to be good.'),
  q(18, 'Idioms & phrases', 'What does "to hold one\'s horses" mean?', ['To ride carefully', 'To wait / be patient', 'To work hard', 'To win a race'], 1, 'Hold your horses = wait, do not rush.'),
  q(19, 'Idioms & phrases', 'What does "to burn the midnight oil" mean?', ['To waste fuel', 'To work or study late into the night', 'To start a fire', 'To celebrate'], 1, 'To work late at night.'),
  q(20, 'Idioms & phrases', 'What does "to beat about the bush" mean?', ['To avoid coming to the point', 'To hunt animals', 'To work in a garden', 'To fight'], 0, 'To talk around a subject without getting to the point.'),
  q(21, 'Idioms & phrases', 'What does "at the eleventh hour" mean?', ['Late at night', 'At the last possible moment', 'Very early', 'On time'], 1, 'At the latest possible time.'),
  q(22, 'Idioms & phrases', 'What does "to turn a deaf ear" mean?', ['To become deaf', 'To ignore deliberately', 'To listen carefully', 'To whisper'], 1, 'To refuse to listen.'),
  // One-word substitution
  q(23, 'One-word substitution', 'One who can speak two languages fluently:', ['Bilingual', 'Polyglot', 'Linguist', 'Translator'], 0, 'Bilingual = two languages. A polyglot speaks many.'),
  q(24, 'One-word substitution', 'A person who believes there is no God:', ['Agnostic', 'Atheist', 'Theist', 'Heretic'], 1, 'An atheist denies God; an agnostic is unsure.'),
  q(25, 'One-word substitution', 'Killing of one\'s own brother:', ['Patricide', 'Regicide', 'Fratricide', 'Homicide'], 2, 'Fratricide (Latin frater = brother).'),
  q(26, 'One-word substitution', 'A place where arms and ammunition are stored:', ['Arsenal', 'Armoury hall', 'Barracks', 'Cantonment'], 0, 'An arsenal stores weapons and ammunition.'),
  q(27, 'One-word substitution', 'Government by the people:', ['Autocracy', 'Democracy', 'Aristocracy', 'Monarchy'], 1, 'Democracy: demos (people) + kratos (rule).'),
  q(28, 'One-word substitution', 'A speech delivered without preparation:', ['Extempore', 'Soliloquy', 'Monologue', 'Oration'], 0, 'Extempore = spoken without preparation (useful for lecturette!).'),
  q(29, 'One-word substitution', 'That which cannot be read:', ['Illegible', 'Ineligible', 'Inaudible', 'Invisible'], 0, 'Illegible = cannot be read. Ineligible = not qualified.'),
  q(30, 'One-word substitution', 'A person who is always hopeful:', ['Pessimist', 'Optimist', 'Realist', 'Fatalist'], 1, 'An optimist expects the best — an OLQ the SSB looks for.'),
  // Spotting errors
  q(31, 'Spotting errors', 'Find the part with an error: (A) Each of the cadets / (B) have completed / (C) the obstacle course / (D) No error', ['A', 'B', 'C', 'D'], 1, '"Each" is singular — it should be "has completed".'),
  q(32, 'Spotting errors', 'Find the part with an error: (A) He is senior / (B) than me / (C) in service / (D) No error', ['A', 'B', 'C', 'D'], 1, '"Senior" takes "to", not "than": senior to me.'),
  q(33, 'Spotting errors', 'Find the part with an error: (A) Neither the captain / (B) nor his men / (C) was present / (D) No error', ['A', 'B', 'C', 'D'], 2, 'With neither…nor, the verb agrees with the nearer subject ("men") — "were present".'),
  q(34, 'Spotting errors', 'Find the part with an error: (A) The news / (B) are very / (C) encouraging today / (D) No error', ['A', 'B', 'C', 'D'], 1, '"News" is uncountable and singular — "is very".'),
  q(35, 'Spotting errors', 'Find the part with an error: (A) I have been / (B) living here / (C) since five years / (D) No error', ['A', 'B', 'C', 'D'], 2, 'Use "for" with a period of time: for five years.'),
  q(36, 'Spotting errors', 'Find the part with an error: (A) She prefers tea / (B) than coffee / (C) in the morning / (D) No error', ['A', 'B', 'C', 'D'], 1, '"Prefer" takes "to": prefers tea to coffee.'),
  q(37, 'Spotting errors', 'Find the part with an error: (A) The platoon / (B) was ordered / (C) to advance forward / (D) No error', ['A', 'B', 'C', 'D'], 2, '"Advance forward" is redundant — advance already means move forward.'),
  // Fill in the blanks
  q(38, 'Fill in the blanks', 'The officer was commended ____ his presence of mind.', ['with', 'for', 'about', 'on'], 1, 'Commended for something.'),
  q(39, 'Fill in the blanks', 'He is accused ____ dereliction of duty.', ['for', 'with', 'of', 'in'], 2, 'Accused of; charged with.'),
  q(40, 'Fill in the blanks', 'The team succeeded ____ crossing the river before dawn.', ['to', 'in', 'at', 'for'], 1, 'Succeed in doing something.'),
  q(41, 'Fill in the blanks', 'If I ____ you, I would accept the challenge.', ['am', 'was', 'were', 'be'], 2, 'Subjunctive mood for unreal conditions: "If I were you".'),
  q(42, 'Fill in the blanks', 'Hardly had the whistle blown ____ the cadets started running.', ['than', 'when', 'then', 'as'], 1, '"Hardly … when" is the correct correlative pair.'),
  q(43, 'Fill in the blanks', 'The commander insisted ____ punctuality.', ['in', 'at', 'on', 'for'], 2, 'Insist on.'),
  // Sentence improvement
  q(44, 'Sentence improvement', 'Improve the underlined part: "He did not know where *was the headquarters*."', ['where the headquarters was', 'where was the headquarter', 'where were the headquarters', 'No improvement'], 0, 'In an indirect question the subject comes before the verb.'),
  q(45, 'Sentence improvement', 'Improve: "The patrol *returned back* safely."', ['returned', 'came back again', 'returned again', 'No improvement'], 0, '"Returned back" is redundant.'),
  q(46, 'Sentence improvement', 'Improve: "One should do *his* duty."', ['their', "one's", 'our', 'No improvement'], 1, '"One" is followed by "one\'s".'),
  // Voice & narration
  q(47, 'Active & passive voice', 'Change to passive: "The sentry stopped the intruder."', ['The intruder is stopped by the sentry.', 'The intruder was stopped by the sentry.', 'The intruder had been stopped by the sentry.', 'The sentry was stopped by the intruder.'], 1, 'Simple past active → was/were + past participle.'),
  q(48, 'Active & passive voice', 'Change to passive: "Who wrote this report?"', ['By whom was this report written?', 'By whom this report was written?', 'Who was written this report?', 'This report was written by who?'], 0, 'Interrogative "who" becomes "By whom" + was + subject + past participle.'),
  q(49, 'Direct & indirect speech', 'Change to indirect: He said, "I am tired."', ['He said that I am tired.', 'He said that he was tired.', 'He said that he is tired.', 'He told that he was tired.'], 1, 'Reporting verb in past → present becomes past; "I" → "he".'),
  q(50, 'Direct & indirect speech', 'Change to indirect: The officer said to me, "Report at 0600 hours."', ['The officer ordered me to report at 0600 hours.', 'The officer said me to report at 0600 hours.', 'The officer ordered that I report at 0600 hours tomorrow.', 'The officer told me that report at 0600 hours.'], 0, 'Imperative → "ordered/told + object + to-infinitive".'),
  // Spelling
  q(51, 'Spelling', 'Choose the correctly spelt word.', ['Lieutenent', 'Lieutenant', 'Leiutenant', 'Lieutanant'], 1, 'Lieutenant.'),
  q(52, 'Spelling', 'Choose the correctly spelt word.', ['Reconnaissance', 'Reconaissance', 'Reconnaisance', 'Reconnaissence'], 0, 'Reconnaissance — double n, double s.'),
  q(53, 'Spelling', 'Choose the correctly spelt word.', ['Accomodation', 'Acommodation', 'Accommodation', 'Accommodatoin'], 2, 'Accommodation — double c, double m.'),
  q(54, 'Spelling', 'Choose the correctly spelt word.', ['Manoeuvre', 'Manouvre', 'Maneouvre', 'Manoevure'], 0, 'Manoeuvre (British/Indian spelling).'),
  // Comprehension (short)
  q(55, 'Comprehension', 'Passage: "Leadership is not a rank; it is a responsibility. A leader eats last, sleeps last and is the first to face danger." — The passage suggests that a leader is primarily defined by:', ['Seniority', 'Privileges', 'Responsibility towards the team', 'Physical strength'], 2, 'The passage contrasts rank with responsibility.'),
  q(56, 'Comprehension', 'Passage: "Courage is not the absence of fear but the judgement that something else is more important than fear." — According to the passage, a courageous person:', ['Feels no fear', 'Acts despite fear for a higher purpose', 'Avoids danger', 'Is reckless'], 1, 'Courage = acting despite fear because something matters more.'),
];
