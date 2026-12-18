// Monthly current-affairs packs: defence and national events that CDS/AFCAT GK
// and the SSB interview draw on. Each item names its source. These were
// gathered from news reports on 16 Dec 2026; check the official release (PIB,
// Ministry of Defence, service websites) before quoting a detail in an exam
// or interview. New packs are added with app updates.
// item: { date, title, detail, source, q?: [question, options, answerIndex] }

export const PACKS = [
  {
    id: '2026-12', month: 'December 2026', items: [
      { date: '2026-12-02', title: 'Dr Jagannath Nayak takes charge as Chairman, DRDO', detail: 'A missile scientist and Director General (Missiles and Strategic Systems), Hyderabad, he was appointed by the Appointments Committee of the Cabinet on 1 December. The post had been held as additional charge by the Defence Secretary since Dr Samir V. Kamat\'s tenure ended on 31 May.', source: 'https://www.theweek.in/wire-updates/national/2026/12/02/jagannath-nayak-takes-charge-as-new-chairman-of-drdo.html', also: 'https://www.deccanchronicle.com/amp/nation/jagannath-nayak-is-new-drdo-chairman-2010224',
        q: ['Who took charge as Chairman of DRDO in December 2026?', ['Dr Jagannath Nayak', 'Dr Samir V. Kamat', 'Dr G. Satheesh Reddy', 'Rajesh Kumar Singh'], 0] },
      { date: '2026-12-15', title: 'Five years of the seven DPSUs carved out of the Ordnance Factory Board', detail: 'Raksha Mantri Rajnath Singh marked five years of the seven defence PSUs formed from the erstwhile OFB (dedicated to the nation on 15 October 2021) at Manekshaw Centre, New Delhi, and urged them to move from production to innovation-led R&D.', source: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2349760', also: 'https://newsonair.gov.in/defence-minister-rajnath-singh-to-attend-five-year-celebrations-of-seven-new-dpsus/',
        q: ['In 2021 the Ordnance Factory Board was replaced by how many new defence PSUs?', ['5', '6', '7', '41'], 2] },
      { date: '2026-12-08', title: 'Navy commissions second indigenous Diving Support Craft (DSC A21)', detail: 'Commissioned at Naval Dockyard, Mumbai. It is the second of five diving support craft built by Titagarh Rail Systems, for diving support, underwater inspection and salvage.', source: 'https://fiinews.com/2026/12/09/manufacture-navy-commissions-diving-support-craft/',
        q: ['The Indian Navy\'s second indigenous Diving Support Craft (DSC A21), commissioned in December 2026, was built by:', ['Titagarh Rail Systems', 'Mazagon Dock', 'Goa Shipyard', 'Cochin Shipyard'], 0] },
      { date: '2026-12-18', title: 'INS Amini scheduled for commissioning', detail: 'Anti-submarine warfare shallow water craft built by GRSE, Kolkata; delivered 5 Nov 2026. Its crest is inspired by the conch shells of Amini Island, Lakshadweep. (Scheduled date: confirm after the event.)', source: 'https://newsonair.gov.in/indigenous-anti-submarine-amini-inducted-into-indian-navy-to-strengthen-coastal-surveillance/', also: 'https://indianmasterminds.com/news/indian-navy-ins-amini-conch-inspired-crest-258802/',
        q: ['INS Amini, an anti-submarine warfare shallow water craft, takes its name from an island in:', ['Lakshadweep', 'Andaman & Nicobar', 'Gulf of Mannar', 'Gulf of Kutch'], 0] },
    ],
  },
  {
    id: '2026-11', month: 'November 2026', items: [
      { date: '2026-11-02', title: 'Exercise Tiger Triumph 2026 (India–US)', detail: '5th edition of the India–US tri-service humanitarian assistance and disaster relief (HADR) exercise opened at Visakhapatnam, with Army, Navy, Air Force and NDRF participation.', source: 'https://indianmasterminds.com/news/defence/exercise-tiger-triumph-2026-247721/',
        q: ['Exercise Tiger Triumph is a tri-service exercise between India and:', ['USA', 'France', 'Japan', 'Australia'], 0] },
      { date: '2026-11-05', title: 'RAHAT MITRA 2026: first India–Myanmar tri-service HADR exercise', detail: 'Held on 5–6 November with Indian Army, Navy and Air Force personnel and Myanmar Defence Forces.', source: 'https://ssbcrackexams.com/defence-current-affairs-10-november-2026/',
        q: ['RAHAT MITRA 2026, the first tri-service HADR exercise of its kind, was held between India and:', ['Myanmar', 'Sri Lanka', 'Bangladesh', 'Nepal'], 0] },
      { date: '2026-11-05', title: 'Pralay missile user evaluation trial', detail: 'Pralay, a short-range quasi-ballistic surface-to-surface missile, was test-fired from Launch Complex-III, Integrated Test Range, Chandipur (Odisha), as part of user evaluation trials before induction.', source: 'https://www.janes.com/defence-intelligence-insights/defence-news/defence/india-conducts-user-evaluation-trials-for-pralay-missile',
        q: ['Pralay, test-fired in November 2026 in a user evaluation trial, is a:', ['Short-range surface-to-surface missile', 'Air-to-air missile', 'Anti-tank guided missile', 'Submarine-launched cruise missile'], 0] },
      { date: '2026-11-10', title: 'IMNEX-26 (India–Myanmar naval exercise)', detail: 'Bilateral naval exercise between the Indian Navy and the Myanmar Navy, reported at Visakhapatnam, 10–14 November.', source: 'https://www.studyiq.com/articles/list-of-military-exercises-of-india/' },
      { date: '2026-11-17', title: 'Exercise Sahayata Setu 2026 (IAF-led HADR)', detail: 'Hosted by the Indian Air Force at Jamnagar, Gujarat, 17–19 November, with about 24–25 nations plus the Army, Navy, Coast Guard and NDMA. Included C-17 paradrops and Chinook underslung operations.', source: 'https://indianmasterminds.com/news/defence/exercise-sahayata-setu-2026-251281/',
        q: ['Exercise Sahayata Setu 2026, a multinational HADR exercise hosted by the IAF, was held at:', ['Jamnagar', 'Jodhpur', 'Hindan', 'Pune'], 0] },
    ],
  },
  {
    id: '2026-10', month: 'October 2026', items: [
      { date: '2026-10-19', title: 'AUSTRAHIND 2026 (India–Australia army exercise)', detail: 'The 5th edition ran at the Foreign Training Node, Thiruvananthapuram, from 19 October to 1 November with about 120 personnel from each army, focusing on jungle, island and coastal operations and HADR. New Zealand observed for the first time.', source: 'https://newsonair.gov.in/joint-military-exercise-austrahind-2026-between-india-and-australia-commences-in-thiruvananthapuram/',
        q: ['Exercise AUSTRAHIND 2026 between India and Australia was held at:', ['Thiruvananthapuram', 'Perth', 'Umroi', 'Mahajan'], 0] },
      { date: '2026-10-04', title: 'Asian Games 2026 (Aichi–Nagoya, Japan) end: India 4th', detail: 'India won 85 medals: 21 gold, 27 silver, 37 bronze, finishing 4th. The women\'s hockey team won gold, ending a 44-year wait for the Asian Games title. (Hangzhou 2022: 107 medals.)', source: 'https://en.wikipedia.org/wiki/2026_Asian_Games_medal_table',
        q: ['At the 2026 Asian Games in Aichi–Nagoya, India finished with how many gold medals?', ['21', '28', '16', '25'], 0] },
      { date: '2026-10-04', title: 'Indian women\'s hockey wins Asian Games gold', detail: 'First Asian Games women\'s hockey title in 44 years (previous: 1982, New Delhi).', source: 'https://www.olympics.com/en/news/asian-games-2026-medal-tally-india-winners-table-list',
        q: ['The 2026 Asian Games were hosted by:', ['Japan', 'China', 'South Korea', 'Qatar'], 0] },
      { date: '2026-10-06', title: 'DRDO tests indigenous high-altitude platform', detail: 'A stratospheric surveillance platform developed by DRDO\'s ADRDE, Agra reached about 21 km and stayed near 20 km for over 30 minutes.', source: 'https://www.eletimes.ai/drdo-successfully-tests-indigenous-high-altitude-surveillance-platform',
        q: ['DRDO\'s indigenous high-altitude (stratospheric) platform tested in October 2026 was developed by its laboratory at:', ['Agra (ADRDE)', 'Hyderabad (DRDL)', 'Pune (ARDE)', 'Bengaluru (ADE)'], 0] },
      { date: '2026-10-14', title: 'DRDO tests quantum key distribution on a military network', detail: 'DRDO configured and tested a quantum key distribution (QKD) platform at the Chandipur test ranges, for secure communication of defence data.', source: 'https://organiser.org/2026/10/18/413954/bharat/drdo-tests-quantum-key-distribution-on-military-track-indigenous-tech-shields-critical-defence-data-from-espionage/',
        q: ['Quantum Key Distribution (QKD), tested by DRDO in 2026, is used for:', ['Secure exchange of encryption keys', 'Missile propulsion', 'Weather forecasting', 'Satellite launch'], 0] },
    ],
  },
  {
    id: '2026-09', month: 'September 2026', items: [
      { date: '2026-09-15', title: 'Yudh Abhyas 2026 (India–US army exercise)', detail: 'The 22nd edition began on 15 September at the Auli Foreign Training Node, Uttarakhand, and the Mahajan Field Firing Range, Rajasthan, with a focus on drones, integrated battle groups and mountain warfare. It closed on 27 September.', source: 'https://newsonair.gov.in/india-us-joint-military-exercise-yudh-abhyas-begins-at-auli-in-uttarakhand-mahajan-field-firing-range-in-rajasthan/', also: 'https://www.army.mil/article/295425/us_indian_armies_open_exercise_yudh_abhyas_2026',
        q: ['Yudh Abhyas is a joint military exercise between India and:', ['The United States', 'Russia', 'France', 'Japan'], 0] },
      { date: '2026-09-12', title: '18th BRICS Summit in New Delhi', detail: 'India hosted the 18th BRICS Summit at Bharat Mandapam, New Delhi, on 12–13 September under its 2026 chairship.', source: 'https://newsonair.gov.in/brics-summit-under-indias-presidency-begins-in-new-delhi/', also: 'https://www.pmindia.gov.in/en/news_updates/brics-new-delhi-declaration-building-for-resilience-innovation-cooperation-and-sustainability/',
        q: ['The 18th BRICS Summit (2026) was hosted by:', ['India', 'Brazil', 'South Africa', 'Russia'], 0] },
      { date: '2026-09-19', title: 'Asian Games open in Aichi–Nagoya', detail: 'The 20th Asian Games ran from 19 September to 4 October 2026 in Aichi Prefecture and Nagoya, Japan.', source: 'https://en.wikipedia.org/wiki/2026_Asian_Games_medal_table' },
      { date: '2026-09-22', title: '72nd National Film Awards', detail: 'President Droupadi Murmu presented the 72nd National Film Awards (reported venue: Ekta Nagar, Kevadia, Gujarat).', source: 'https://www.chronicleindia.in/current-affairs/monthly/september-2026' },
      { date: '2026-09-30', title: 'India in WEF Travel & Tourism Development Index 2026', detail: 'India ranked 31st, up from 39th in 2024.', source: 'https://www.chronicleindia.in/current-affairs/monthly/september-2026' },
    ],
  },
  {
    id: '2026-appointments', month: 'Service chiefs (2026)', items: [
      { date: '2026-05-31', title: 'Gen N. S. Raja Subramani becomes Chief of Defence Staff', detail: 'Third CDS and Secretary, Department of Military Affairs.', source: 'https://en.wikipedia.org/wiki/N._S._Raja_Subramani',
        q: ['Who took over as India\'s third Chief of Defence Staff in May 2026?', ['Gen N. S. Raja Subramani', 'Gen Anil Chauhan', 'Gen Manoj Pande', 'Gen Upendra Dwivedi'], 0] },
      { date: '2026-05-31', title: 'Adm Krishna Swaminathan becomes Chief of the Naval Staff', detail: '27th Chief of the Naval Staff.', source: 'https://en.wikipedia.org/wiki/Krishna_Swaminathan',
        q: ['The Chief of the Naval Staff who took office on 31 May 2026 is:', ['Adm Krishna Swaminathan', 'Adm Dinesh K. Tripathi', 'Adm R. Hari Kumar', 'Adm Karambir Singh'], 0] },
      { date: '2026-06-30', title: 'Gen Dhiraj Seth becomes Chief of the Army Staff', detail: '31st Chief of the Army Staff.', source: 'https://newsonair.gov.in/general-dhiraj-seth-takes-charge-as-31st-chief-of-the-army-staff/',
        q: ['Who became the 31st Chief of the Army Staff on 30 June 2026?', ['Gen Dhiraj Seth', 'Gen Upendra Dwivedi', 'Gen M. M. Naravane', 'Gen Manoj Pande'], 0] },
      { date: '2026-10-31', title: 'Chief of the Air Staff: check the official source', detail: 'Sources disagree on whether there was a change of Air Chief in October 2026. Check indianairforce.nic.in before your interview.', source: 'https://en.wikipedia.org/wiki/Chief_of_the_Air_Staff_(India)' },
    ],
  },
];

// Practice questions generated from the packs (subject "Current Affairs").
export function currentAffairsQuestions() {
  const out = [];
  for (const p of PACKS) {
    p.items.forEach((it, i) => {
      if (!it.q) return;
      const [text, opts, a0] = it.q;
      // Rotate options so the correct answer is not always in the same place.
      const r = (out.length * 3 + i) % opts.length;
      const options = opts.map((_, k) => opts[(k + r) % opts.length]);
      const a = (a0 - r + opts.length) % opts.length;
      out.push({ id: `ca-${p.id}-${i}`, subject: 'Current Affairs', topic: p.month, level: 2, q: text, options, a, explanation: `${it.title} (${it.date}). ${it.detail} Source: ${it.source}`, exams: ['cds', 'afcat'] });
    });
  }
  return out;
}
