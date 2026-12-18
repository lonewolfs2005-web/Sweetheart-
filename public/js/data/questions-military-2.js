// Original Military Aptitude practice questions, set 2 (AFCAT/SSB general
// awareness): ranks, organisation, academies, aviation basics, navigation,
// operations, equipment and awards. Static facts only, written for this app;
// NOT copied from any past paper. level: 1 easy · 2 medium · 3 hard.
const S = 'Military Aptitude';
const m = (id, topic, level, text, options, a, explanation) => ({ id: `ma-${id}`, subject: S, topic, level, q: text, options, a, explanation, exams: ['cds', 'afcat'] });

export default [
  // ---------------- Ranks
  m(101, 'Ranks', 1, 'An Army Captain is equivalent to which Navy rank?', ['Lieutenant', 'Sub Lieutenant', 'Lieutenant Commander', 'Commander'], 0, 'Captain (Army) = Lieutenant (Navy) = Flight Lieutenant (Air Force).'),
  m(102, 'Ranks', 2, 'The Air Force equivalent of an Army Lieutenant General is:', ['Air Vice Marshal', 'Air Marshal', 'Air Commodore', 'Air Chief Marshal'], 1, 'Lieutenant General = Vice Admiral = Air Marshal.'),
  m(103, 'Ranks', 2, 'The Navy equivalent of an Army Lieutenant Colonel is:', ['Captain', 'Commander', 'Lieutenant Commander', 'Commodore'], 1, 'Lieutenant Colonel = Commander = Wing Commander.'),
  m(104, 'Ranks', 3, 'A Navy Rear Admiral is equivalent to an Air Force:', ['Air Commodore', 'Air Vice Marshal', 'Air Marshal', 'Group Captain'], 1, 'Rear Admiral = Major General = Air Vice Marshal.'),
  m(105, 'Ranks', 1, 'The first commissioned officer rank in the Indian Air Force is:', ['Pilot Officer', 'Flying Officer', 'Flight Lieutenant', 'Squadron Leader'], 1, 'Officers are commissioned as Flying Officers. (Pilot Officer is no longer used.)'),
  m(106, 'Ranks', 1, 'Who was the first Indian Commander-in-Chief of the Indian Army?', ['Gen K.S. Thimayya', 'Gen K.M. Cariappa', 'Gen S.H.F.J. Manekshaw', 'Gen J.N. Chaudhuri'], 1, 'Gen (later Field Marshal) K.M. Cariappa took over on 15 January 1949, now Army Day.'),
  m(107, 'Ranks', 2, 'Sam Manekshaw was promoted to Field Marshal in:', ['1971', '1972', '1973', '1975'], 2, 'On 1 January 1973, after the 1971 war.'),
  m(108, 'Ranks', 3, 'Arjan Singh was conferred the rank of Marshal of the Indian Air Force in:', ['1965', '1971', '2002', '2010'], 2, 'In January 2002; he is the only IAF officer to hold the five-star rank.'),

  // ---------------- Organisation
  m(109, 'Organisation', 2, 'An Army infantry battalion is usually commanded by a:', ['Major', 'Colonel', 'Brigadier', 'Major General'], 1, 'Commanding Officers of battalions are Colonels.'),
  m(110, 'Organisation', 2, 'An Army division is commanded by a:', ['Brigadier', 'Major General', 'Lieutenant General', 'Colonel'], 1, 'Brigade: Brigadier · Division: Major General · Corps: Lieutenant General.'),
  m(111, 'Organisation', 2, 'An Army corps is commanded by a:', ['Major General', 'Lieutenant General', 'General', 'Brigadier'], 1, 'A corps is commanded by a Lieutenant General.'),
  m(112, 'Organisation', 3, 'Not counting the Army Training Command, how many operational commands does the Indian Army have?', ['4', '5', '6', '7'], 2, 'Northern, Western, South Western, Central, Eastern and Southern: six, plus ARTRAC.'),
  m(113, 'Organisation', 2, 'The headquarters of the Army\'s Eastern Command is at:', ['Guwahati', 'Kolkata', 'Shillong', 'Lucknow'], 1, 'Fort William, Kolkata.'),
  m(114, 'Organisation', 2, 'The Southern Naval Command is headquartered at:', ['Chennai', 'Kochi', 'Visakhapatnam', 'Karwar'], 1, 'Kochi; it is the Navy\'s training command.'),
  m(115, 'Organisation', 1, 'The Western Naval Command is headquartered at:', ['Mumbai', 'Karwar', 'Goa', 'Porbandar'], 0, 'Mumbai.'),
  m(116, 'Organisation', 1, 'The Eastern Naval Command is headquartered at:', ['Kolkata', 'Chennai', 'Visakhapatnam', 'Port Blair'], 2, 'Visakhapatnam.'),
  m(117, 'Organisation', 2, 'India\'s only tri-service theatre command, the Andaman and Nicobar Command, is headquartered at:', ['Car Nicobar', 'Sri Vijaya Puram (Port Blair)', 'Campbell Bay', 'Diglipur'], 1, 'Port Blair, renamed Sri Vijaya Puram in 2024.'),
  m(118, 'Organisation', 3, 'The Indian Air Force Training Command is headquartered at:', ['Hyderabad', 'Bengaluru', 'Nagpur', 'Allahabad'], 1, 'Bengaluru. (Maintenance Command is at Nagpur.)'),

  // ---------------- Academies & schools
  m(119, 'Academies', 1, 'The Air Force Academy is located at:', ['Dundigal, Hyderabad', 'Bidar', 'Yelahanka', 'Hakimpet'], 0, 'Dundigal, near Hyderabad.'),
  m(120, 'Academies', 1, 'The Indian Naval Academy is located at:', ['Kochi', 'Ezhimala', 'Goa', 'Lonavala'], 1, 'Ezhimala, Kannur district, Kerala.'),
  m(121, 'Academies', 2, 'The Officers Training Academies (OTA) are located at:', ['Chennai and Gaya', 'Dehradun and Mhow', 'Pune and Chennai', 'Gaya and Bhopal'], 0, 'OTA Chennai and OTA Gaya.'),
  m(122, 'Academies', 2, 'The Defence Services Staff College is at:', ['Mhow', 'Wellington', 'Secunderabad', 'Pune'], 1, 'Wellington, Nilgiris, Tamil Nadu.'),
  m(123, 'Academies', 3, 'The College of Defence Management is located at:', ['New Delhi', 'Secunderabad', 'Mhow', 'Pune'], 1, 'Secunderabad, Telangana.'),
  m(124, 'Academies', 2, 'The High Altitude Warfare School is at:', ['Leh', 'Gulmarg', 'Sonamarg', 'Tawang'], 1, 'Gulmarg, Jammu and Kashmir.'),
  m(125, 'Academies', 3, 'The Counter Insurgency and Jungle Warfare School is at:', ['Vairengte, Mizoram', 'Dimapur, Nagaland', 'Imphal, Manipur', 'Tezpur, Assam'], 0, 'Vairengte, Mizoram.'),

  // ---------------- Aviation basics
  m(126, 'Aviation', 1, 'An aircraft\'s rotation about its vertical axis is called:', ['Roll', 'Pitch', 'Yaw', 'Bank'], 2, 'Roll: longitudinal axis · Pitch: lateral axis · Yaw: vertical axis.'),
  m(127, 'Aviation', 1, 'Which control surface mainly controls pitch?', ['Ailerons', 'Elevator', 'Rudder', 'Flaps'], 1, 'The elevator on the tailplane controls pitch.'),
  m(128, 'Aviation', 2, 'The rudder mainly controls:', ['Roll', 'Pitch', 'Yaw', 'Lift'], 2, 'The rudder on the fin controls yaw.'),
  m(129, 'Aviation', 1, 'Which of these is NOT one of the four forces acting on an aircraft in flight?', ['Lift', 'Drag', 'Thrust', 'Torque'], 3, 'The four forces are lift, weight, thrust and drag.'),
  m(130, 'Aviation', 2, 'An aircraft\'s airspeed indicator works from air pressure measured by the:', ['Altimeter', 'Pitot tube', 'Gyroscope', 'Fuel gauge'], 1, 'The pitot-static system compares total and static pressure.'),
  m(131, 'Aviation', 2, 'Wing flaps are lowered mainly to:', ['Increase speed in cruise', 'Increase lift at low speed for take-off and landing', 'Turn the aircraft', 'Reduce weight'], 1, 'Flaps raise lift (and drag) at low speed.'),
  m(132, 'Aviation', 1, 'An aircraft flying "supersonic" is flying faster than:', ['Sound', 'Light', '1,000 km/h always', 'The wind'], 0, 'Faster than the local speed of sound (above Mach 1).'),
  m(133, 'Aviation', 1, 'Hindustan Aeronautics Limited (HAL) is headquartered in:', ['Hyderabad', 'Bengaluru', 'Nashik', 'Kanpur'], 1, 'Bengaluru.'),
  m(134, 'Aviation', 2, 'The Su-30MKI is built in India under licence by HAL at:', ['Koraput', 'Nashik', 'Kanpur', 'Lucknow'], 1, 'HAL Nashik.'),
  m(135, 'Aviation', 2, '"Prachand" is India\'s:', ['Light combat helicopter', 'Trainer aircraft', 'Transport aircraft', 'Drone'], 0, 'The HAL Prachand light combat helicopter.'),
  m(136, 'Aviation', 2, '"Dhruv" is HAL\'s:', ['Advanced Light Helicopter', 'Fighter jet', 'Cargo aircraft', 'Missile'], 0, 'The Dhruv Advanced Light Helicopter (ALH).'),
  m(137, 'Aviation', 3, '"Netra" in IAF service is an:', ['Airborne early warning and control aircraft', 'Air-to-air missile', 'Attack helicopter', 'Air refuelling tanker'], 0, 'DRDO\'s AEW&C system on the Embraer platform.'),
  m(138, 'Aviation', 3, 'The C-295 transport aircraft are being built in India at Vadodara by:', ['HAL and Boeing', 'Tata Advanced Systems and Airbus', 'L&T and Lockheed Martin', 'BEL and Dassault'], 1, 'Tata Advanced Systems with Airbus; the final assembly line opened in 2024.'),

  // ---------------- Navigation & maps
  m(139, 'Navigation', 1, 'You face East and turn 90° anticlockwise. Which way do you face now?', ['North', 'South', 'West', 'North-East'], 0, 'Anticlockwise from East is North.'),
  m(140, 'Navigation', 2, 'If the bearing of B from A is 060°, the bearing of A from B is:', ['120°', '240°', '300°', '060°'], 1, 'The back bearing is 180° away: 060° + 180° = 240°.'),
  m(141, 'Navigation', 2, 'On a contour map, contour lines drawn very close together show:', ['Flat ground', 'A steep slope', 'A river', 'A road'], 1, 'Close contours mean height changes quickly: steep ground.'),
  m(142, 'Navigation', 1, 'The latitude of the Equator is:', ['0°', '90°', '23.5°', '180°'], 0, 'The Equator is 0° latitude.'),
  m(143, 'Navigation', 2, 'Indian Standard Time is based on the meridian of:', ['75° E', '82.5° E', '90° E', '68.7° E'], 1, '82.5° E, near Mirzapur.'),
  m(144, 'Navigation', 2, 'A speed of one knot means:', ['1 km per hour', '1 nautical mile per hour', '1 mile per minute', '1 metre per second'], 1, 'One nautical mile (about 1.852 km) per hour.'),
  m(145, 'Navigation', 1, 'In the 24-hour clock, 0001 hours is:', ['One minute past midnight', 'One minute past noon', '1:00 am', '10:00 am'], 0, '0001 is 12:01 am.'),

  // ---------------- Operations & military history
  m(146, 'Military history', 1, 'Vijay Diwas (16 December) marks:', ['The end of the 1971 war with Pakistan\'s surrender at Dhaka', 'The Kargil victory', 'Independence Day of the Navy', 'The 1965 ceasefire'], 0, 'About 93,000 troops surrendered at Dhaka on 16 December 1971. Kargil Vijay Diwas is 26 July.'),
  m(147, 'Military history', 3, 'Operation Parakram (2001–02) was:', ['An evacuation from Kuwait', 'A large mobilisation after the attack on Parliament', 'A UN mission in Congo', 'A naval exercise with the US'], 1, 'The Army mobilised along the western border after the December 2001 Parliament attack.'),
  m(148, 'Military history', 2, 'The Battle of Saragarhi (1897) was fought by soldiers of the:', ['36th Sikhs', 'Gorkha Rifles', 'Rajputana Rifles', 'Madras Regiment'], 0, '21 soldiers of the 36th Sikhs (today 4 Sikh) held the post against thousands; 12 September is Saragarhi Day.'),
  m(149, 'Military history', 2, 'Operation Cactus (1988) stopped a coup attempt in:', ['Sri Lanka', 'Maldives', 'Seychelles', 'Mauritius'], 1, 'Indian paratroopers flew to Malé at the Maldives government\'s request.'),
  m(150, 'Military history', 2, 'Operation Rahat (2015) evacuated Indians from:', ['Libya', 'Yemen', 'Iraq', 'Nepal'], 1, 'Yemen, by sea and air.'),
  m(151, 'Military history', 1, 'Operation Ganga (2022) brought Indian citizens home from:', ['Afghanistan', 'Ukraine', 'Sudan', 'Israel'], 1, 'Ukraine, through neighbouring countries.'),
  m(152, 'Military history', 2, 'Operation Kaveri (2023) evacuated Indians from:', ['Sudan', 'Yemen', 'Ukraine', 'Libya'], 0, 'Sudan.'),
  m(153, 'Military history', 1, '"Yeh Dil Maange More" is associated with which Kargil hero?', ['Capt Vikram Batra', 'Lt Manoj Kumar Pandey', 'Grenadier Yogendra Singh Yadav', 'Rifleman Sanjay Kumar'], 0, 'Capt Vikram Batra, Param Vir Chakra (posthumous).'),

  // ---------------- Weapons & platforms
  m(154, 'Equipment', 1, 'Missiles of the Agni series are:', ['Surface-to-surface ballistic missiles', 'Air-to-air missiles', 'Anti-tank missiles', 'Torpedoes'], 0, 'Agni missiles are long-range surface-to-surface ballistic missiles.'),
  m(155, 'Equipment', 1, '"Nag" is an:', ['Anti-tank guided missile', 'Aircraft carrier', 'Air defence gun', 'Submarine'], 0, 'DRDO\'s Nag is an anti-tank guided missile.'),
  m(156, 'Equipment', 2, '"Astra" is an:', ['Air-to-air missile', 'Anti-ship missile', 'Artillery gun', 'Tank'], 0, 'Astra is a beyond-visual-range air-to-air missile.'),
  m(157, 'Equipment', 2, 'INS Arihant is a:', ['Nuclear-powered ballistic missile submarine', 'Aircraft carrier', 'Destroyer', 'Survey ship'], 0, 'India\'s first indigenous SSBN.'),
  m(158, 'Equipment', 1, '"Arjun" is India\'s:', ['Main battle tank', 'Fighter aircraft', 'Rifle', 'Frigate'], 0, 'The Arjun main battle tank was developed by DRDO.'),
  m(159, 'Equipment', 2, '"Pinaka" is a:', ['Multi-barrel rocket launcher', 'Light tank', 'Helicopter', 'Patrol vessel'], 0, 'Pinaka is a multi-barrel rocket launcher system.'),

  // ---------------- Awards
  m(160, 'Awards', 1, 'India\'s highest peacetime gallantry award is the:', ['Kirti Chakra', 'Ashoka Chakra', 'Shaurya Chakra', 'Param Vir Chakra'], 1, 'Peacetime: Ashoka Chakra, Kirti Chakra, Shaurya Chakra.'),
  m(161, 'Awards', 1, 'The second-highest wartime gallantry award is the:', ['Vir Chakra', 'Maha Vir Chakra', 'Sena Medal', 'Kirti Chakra'], 1, 'Wartime: Param Vir Chakra, Maha Vir Chakra, Vir Chakra.'),
  m(162, 'Awards', 2, 'The Kirti Chakra is India\'s:', ['Second-highest peacetime gallantry award', 'Highest wartime gallantry award', 'Highest civilian award', 'Distinguished service award'], 0, 'It ranks after the Ashoka Chakra.'),

  // ---------------- Customs & terms
  m(163, 'Customs & terms', 2, 'The motto of the National Cadet Corps (NCC) is:', ['Unity and Discipline', 'Service Before Self', 'Duty, Honour, Courage', 'Sarvatra Izzat-o-Iqbal'], 0, '"Unity and Discipline" (Ekta aur Anushasan).'),
  m(164, 'Customs & terms', 1, 'The motto of the Indian Army is:', ['Service Before Self', 'Touch the Sky with Glory', 'Unity and Discipline', 'We Protect'], 0, '"Service Before Self". "Touch the Sky with Glory" is the IAF\'s.'),
  m(165, 'Customs & terms', 3, 'The motto of the Indian Coast Guard is:', ['Sham No Varunah', 'Vayam Rakshamah', 'Nabhah Sparsham Deeptam', 'Sarvatra'], 1, '"Vayam Rakshamah": We protect.'),
  m(166, 'Customs & terms', 1, 'In military language, a "recce" is a:', ['Reconnaissance', 'Recruit', 'Rest period', 'Radio check'], 0, 'Short for reconnaissance: going ahead to gather information.'),
  m(167, 'Customs & terms', 1, 'In the NATO phonetic alphabet, the letter T is spoken as:', ['Tiger', 'Tango', 'Tom', 'Toronto'], 1, 'T = Tango (A Alfa, B Bravo, C Charlie…).'),
  m(168, 'Customs & terms', 2, 'In the NATO phonetic alphabet, "Sierra" stands for:', ['C', 'S', 'Z', 'X'], 1, 'Sierra = S.'),
  m(169, 'Customs & terms', 2, 'A "sortie" in air force usage is:', ['One flight by one aircraft on a mission', 'A parade', 'A type of runway', 'A squadron badge'], 0, 'One mission flown by one aircraft.'),
];
