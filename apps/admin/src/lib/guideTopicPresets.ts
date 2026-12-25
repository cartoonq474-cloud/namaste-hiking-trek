export type GuideTopicIconKey =
  | 'bed'
  | 'utensils'
  | 'sun'
  | 'clock'
  | 'file-text'
  | 'shield'
  | 'activity'
  | 'compass'
  | 'map'
  | 'bus'
  | 'users'
  | 'fast-forward'
  | 'briefcase'
  | 'mountain'
  | 'leaf'
  | 'user-plus'
  | 'alert-circle'
  | 'wallet'
  | 'calendar'
  | 'coins'
  | 'info';

export interface GuideTopicItem {
  id?: string;
  icon?: string;
  title: string;
  content: string;
}

export const GUIDE_ICON_OPTIONS: Array<{ key: GuideTopicIconKey; label: string }> = [
  { key: 'bed', label: 'Accommodation (Bed)' },
  { key: 'utensils', label: 'Food & Meals (Cup/Dining)' },
  { key: 'sun', label: 'Best Time / Weather (Sun)' },
  { key: 'clock', label: 'Typical Day / Schedule (Clock)' },
  { key: 'file-text', label: 'Permits & Documents (File)' },
  { key: 'shield', label: 'Acclimatization & Safety (Shield)' },
  { key: 'activity', label: 'Difficulty & Fitness (Pulse)' },
  { key: 'compass', label: 'Culture & Heritage (Compass)' },
  { key: 'map', label: 'Route & Alternatives (Map)' },
  { key: 'bus', label: 'Road & Transport (Transit)' },
  { key: 'users', label: 'Families, Solo & Age (Users)' },
  { key: 'fast-forward', label: 'Trip Extensions (Forward)' },
  { key: 'briefcase', label: 'Porter & Luggage (Bag)' },
  { key: 'mountain', label: 'Helicopter / Peaks (Mountain)' },
  { key: 'leaf', label: 'Responsible Trekking (Eco)' },
  { key: 'user-plus', label: 'Guided vs Independent (Guide)' },
  { key: 'alert-circle', label: 'Emergency & Evacuation (Alert)' },
  { key: 'wallet', label: 'Money & ATMs (Wallet)' },
  { key: 'calendar', label: 'Cost & Booking (Calendar)' },
  { key: 'coins', label: 'Tipping Culture (Currency)' },
  { key: 'info', label: 'Important Practical Notes (Info)' },
];

export const DEFAULT_DETAILS_SUPPORT_NOTE =
  'If you have any specific questions about your fitness, group size, or private upgrades, email or WhatsApp our lead team. We reply promptly to help you plan.';

export function slugifyGuideTopicId(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function inferGuideTopicIcon(title: string, id = ''): GuideTopicIconKey {
  const hay = `${id} ${title}`.toLowerCase();
  if (/accommod|teahouse|hotel|lodge|sleep/.test(hay)) return 'bed';
  if (/food|meal|eat|diet|dining/.test(hay)) return 'utensils';
  if (/best time|season|weather|climate|monsoon/.test(hay)) return 'sun';
  if (/typical day|daily|routine|schedule/.test(hay)) return 'clock';
  if (/permit|tims|visa|document|pass/.test(hay)) return 'file-text';
  if (/acclimat|altitude|ams|oxygen|spo2/.test(hay)) return 'shield';
  if (/difficult|fitness|train|pace|physical/.test(hay)) return 'activity';
  if (/cultur|tamang|sherpa|buddhist|heritage|tradition|monastery/.test(hay)) return 'compass';
  if (/route|alternat|itinerary|circuit/.test(hay)) return 'map';
  if (/road|drive|transport|flight|jeep|bus/.test(hay)) return 'bus';
  if (/age|famil|solo|older|senior|children/.test(hay)) return 'users';
  if (/exten|combine|side trip/.test(hay)) return 'fast-forward';
  if (/porter|luggage|weight|duffle|bag/.test(hay)) return 'briefcase';
  if (/helicopter|heli|charter|upgrade/.test(hay)) return 'mountain';
  if (/responsib|conserv|eco|leave no trace|plastic/.test(hay)) return 'leaf';
  if (/independ|guided/.test(hay)) return 'user-plus';
  if (/emergen|evacuat|rescue|insurance/.test(hay)) return 'alert-circle';
  if (/money|atm|cash|currency|exchange/.test(hay)) return 'wallet';
  if (/cost|book|deposit|payment/.test(hay)) return 'calendar';
  if (/tip|tipping|gratuity/.test(hay)) return 'coins';
  return 'info';
}

export function buildStandardGuideTopics(trekTitle?: string, durationDays?: number): GuideTopicItem[] {
  const cleanTitle = (trekTitle || '').trim() || 'Langtang Valley Trek';
  const days = durationDays && durationDays > 0 ? durationDays : 11;
  const hotelNights = Math.max(2, Math.min(3, Math.floor(days / 4)));
  const trailNights = Math.max(1, days - hotelNights - 1);
  const isLangtang = /langtang/i.test(cleanTitle);

  if (isLangtang) {
    return [
      {
        id: 'accommodation',
        icon: 'bed',
        title: `Accommodation for the ${cleanTitle}`,
        content: [
          `On this ${days}-day itinerary, you stay 3 nights in a quality 3-star hotel in Kathmandu (Thamel) and 7 nights in local mountain guesthouses and teahouses along the trekking trail.`,
          '<h5>What to expect in Kathmandu</h5>',
          'We accommodate our guests in a well-appointed 3-star hotel in Thamel on a twin-sharing basis (or private room upon request). Rooms feature private en-suite bathrooms, high-speed Wi-Fi, 24/7 hot water, comfortable bedding, and included daily breakfast.',
          '<h5>What to expect in Langtang Teahouses</h5>',
          'The Langtang Valley Trek is an established teahouse route. Lodges in Syabrubesi, Lama Hotel, Langtang Village, and Kyanjin Gompa provide twin-bed rooms with mattresses, pillows, and blankets. Rooms are clean but unheated; bringing a warm four-season sleeping bag (-15°C to -20°C rating) is strongly recommended for nights at Kyanjin Gompa (3,870 m).',
          'Bathrooms are communal, with a mix of Western sitting toilets and squat toilets. Hot showers heated by gas geysers or solar are available at lower settlements and at Kyanjin Gompa for a small fee (approx. USD 3–5). Dining halls are heated in the evenings by central wood or briquette stoves.',
        ].join('\n\n'),
      },
      {
        id: 'food',
        icon: 'utensils',
        title: `Available Food in ${cleanTitle}`,
        content: [
          'Teahouse menus in Langtang offer wholesome, energizing meals prepared fresh to order. The staples include:',
          "<strong>Dal Bhat Tarkari:</strong> The national trekking powerhouse consisting of steamed rice, spiced lentil soup, vegetable curry, and pickles. It is freshly cooked, easily digestible, and comes with free refills—earning the famous saying 'Dal Bhat Power, 24 Hour!'",
          '<strong>Other Meals:</strong> Vegetable fried rice, chow mein noodles, potato rosti, momo dumplings, garlic soup (great for acclimatization), chapati, Tibetan bread, porridge, muesli, and eggs cooked to your preference.',
          '<strong>Kyanjin Yak Cheese:</strong> At Kyanjin Gompa, you can sample and buy authentic yak cheese produced at the historic local dairy facility established with Swiss assistance in the 1950s.',
          'We recommend a predominantly vegetarian diet on the trail for optimal digestive comfort and hygiene at higher elevations.',
        ].join('\n\n'),
      },
      {
        id: 'best-time',
        icon: 'sun',
        title: 'Best Time to Trek the Langtang Valley',
        content: [
          'The two prime trekking seasons in the Langtang region are <strong>Spring (March to May)</strong> and <strong>Autumn (September to November)</strong>.',
          '<strong>Spring (March - May):</strong> Temperatures are moderate, rhododendron forests explode in red and pink blooms across the middle valley, and days are pleasantly long with crystal clear mornings.',
          '<strong>Autumn (September - November):</strong> Post-monsoon clarity brings the sharpest mountain visibility of the year, stable weather, and deep blue Himalayan skies. Daytime trekking temperatures are comfortable, though nights at Kyanjin Gompa drop below freezing.',
          '<strong>Winter (December - February):</strong> Quiet trails and pristine snowy peaks, but severe cold at Kyanjin Gompa and snow may close higher viewpoints. Monsoon (June - August) brings frequent rain in the lower forest and potential highway landslides.',
        ].join('\n\n'),
      },
      {
        id: 'typical-day',
        icon: 'clock',
        title: `A Typical Day on the ${cleanTitle}`,
        content: [
          'Each trekking day follows an enjoyable, healthy mountain rhythm:',
          '<strong>Morning:</strong> Wake up around 6:30–7:00 AM, pack your main duffle bag for the porters, and enjoy a hearty breakfast with hot ginger tea in the lodge dining room. Trekking starts around 7:45–8:00 AM while the mountain air is fresh and views are crisp.',
          '<strong>Midday:</strong> Walk for 3 to 4 hours with water and photography breaks, stopping around noon at a scenic riverside lodge for a cooked lunch and 1 hour of rest.',
          '<strong>Afternoon:</strong> Walk another 2 to 3 hours to reach your scheduled overnight village by 2:30–3:30 PM. Check into your room, change into dry warm clothes, and explore the village or relax.',
          "<strong>Evening:</strong> Gather in the warm dining room around 6:30 PM for dinner. Your guide checks your oxygen levels with a pulse oximeter, reviews the day, and briefs you on tomorrow's trail before heading to bed around 9:00 PM.",
        ].join('\n\n'),
      },
      {
        id: 'permits',
        icon: 'file-text',
        title: `Permits for ${cleanTitle}`,
        content: [
          `Two official permits are mandatory for the ${cleanTitle}:`,
          '<strong>1. Langtang National Park Entry Permit:</strong> NPR 3,000 per person (approx. USD 25–30). Issued by the Department of National Parks and Wildlife Conservation.',
          "<strong>2. TIMS Card (Trekkers' Information Management System):</strong> NPR 2,000 per person (approx. USD 16–20). Issued by the Nepal Tourism Board (NTB) / Trekking Agencies' Association of Nepal (TAAN).",
          'Both permits are fully included in your Namaste Hiking Trek package. We arrange all permits in Kathmandu prior to departure—you simply provide your passport copy and 2 passport photos.',
        ].join('\n\n'),
      },
      {
        id: 'acclimatization',
        icon: 'shield',
        title: `Acclimatization during the ${cleanTitle}`,
        content: [
          'Altitude safety is the cornerstone of our Langtang itinerary design. The route climbs gradually from Syabrubesi (1,450 m) to Lama Hotel (2,480 m), Langtang Village (3,430 m), and Kyanjin Gompa (3,830 m).',
          `Our ${days}-day schedule incorporates <strong>two nights at Kyanjin Gompa (3,830 m)</strong>. The short 3-hour Day 6 walk and afternoon acclimatization stroll above the village help your body adjust above 3,800 m before the dawn ascent to Tserko Ri (4,984 m) or Kyanjin Ri (4,773 m) on Day 7.`,
          'Our guides carry medical pulse oximeters to check your oxygen saturation (SpO2) twice daily. The golden rules apply: climb high, sleep low, maintain 3–4 liters of daily water intake, walk at a conversational pace, and inform your guide immediately if you experience headache, nausea, or dizziness.',
        ].join('\n\n'),
      },
      {
        id: 'difficulty',
        icon: 'activity',
        title: `Difficulty and Physical Fitness Required for ${cleanTitle}`,
        content: [
          `The classic ${cleanTitle} is graded <strong>Moderate</strong>. It does not require technical mountaineering skills, ropes, crampons, or glacier crossings on the standard route.`,
          'However, it is a multi-day mountain trek involving 5 to 7 hours of daily walking across uneven stone steps, forest trails, suspension bridges, and sustained elevation gains and losses. The highest sleeping elevation is 3,870 m, and optional hikes reach up to 4,984 m.',
          '<strong>Recommended Preparation:</strong> Start cardiovascular and leg endurance training 6 to 8 weeks prior to departure. Focus on stair climbing, uphill and downhill hill walking, squats, and brisk hiking carrying a 5–7 kg daypack. Good trekking poles are invaluable for protecting knees during the long descent.',
        ].join('\n\n'),
      },
      {
        id: 'culture',
        icon: 'compass',
        title: 'Cultural Insights: Tamang Heritage and Buddhist Traditions',
        content: [
          'The Langtang Valley is the ancestral heartland of the Tamang and Tibetan-origin Bhotia communities. Their culture is deeply interwoven with Tibetan Buddhism:',
          '<strong>Sacred Monuments:</strong> The trail is lined with intricately carved mani walls (stones etched with the mantra <em>Om Mani Padme Hum</em>), whitewashed chortens, and colorful prayer flags carrying prayers on the mountain winds. Always pass mani walls and stupas clockwise.',
          '<strong>Kyanjin Gompa:</strong> Believed to be centuries old, this sacred monastery provides a serene sanctuary for meditation and religious ceremonies. Trekkers are welcome to enter quietly, observe butter lamps, and experience Buddhist puja rituals.',
          '<strong>Hospitality:</strong> Staying in family-run teahouses gives you direct contact with locals, their craftsmanship, cuisine, and mountain folklore.',
        ].join('\n\n'),
      },
      {
        id: 'route-alternatives',
        icon: 'map',
        title: `Route and Alternatives for the ${cleanTitle}`,
        content: [
          'The standard classic route is an out-and-back journey through the Langtang Khola valley: Syabrubesi → Lama Hotel → Langtang Village → Kyanjin Gompa and return.',
          `While compressed 7 or 8-day itineraries skip Kathmandu sightseeing and rush the valley, our ${days}-day package includes a guided UNESCO heritage warm-up tour in Kathmandu, scenic daylight road travel, a gradual acclimatization stage into Kyanjin Gompa, and two nights at 3,830 m for viewpoint exploration.`,
          'For trekkers seeking longer circuits, Langtang connects seamlessly into the <strong>Tamang Heritage Trail</strong> (adding 4–5 days via Gatlang and Tatopani) or the <strong>Sacred Gosaikunda Lake and Laurebina Pass Trek</strong> crossing over to Helambu.',
        ].join('\n\n'),
      },
      {
        id: 'road-travel',
        icon: 'bus',
        title: 'Overland Road Travel: Driving from Kathmandu to Syabrubesi',
        content: [
          'One of the primary benefits of the Langtang trek is that it requires <strong>no domestic flights</strong>, completely avoiding the weather cancellations common in Lukla or Jomsom.',
          'The drive from Kathmandu to Syabrubesi covers approximately 120–130 kilometres and takes 6 to 8 hours depending on road conditions and local traffic. The route passes through Galchhi, Trishuli Bazaar, and the district capital of Dhunche before winding down to the river confluence at Syabrubesi (1,420 m).',
          'The road is paved for the first half, with unpaved and bumpy mountain sections between Betrawati and Dhunche. We utilize rugged four-wheel-drive private jeeps or tourist vehicles to ensure a comfortable and safe overland journey.',
        ].join('\n\n'),
      },
      {
        id: 'age-groups',
        icon: 'users',
        title: `${cleanTitle} for Families, Solo & Older Trekkers`,
        content: [
          'Because Langtang combines moderate trail stages with road access, it is exceptionally adaptable across age groups:',
          '<strong>Families:</strong> Excellent for active children and teenagers (ages 8+). Stages can be shortened if needed, and teahouses provide comfortable environments. The high viewpoint hikes on Day 8 can be kept gentle or optional.',
          '<strong>Older Travelers:</strong> Highly recommended due to the progressive ascent rate and absence of mountain flights. We recommend trekking poles, porter support for all luggage, and a private jeep transfer for maximum road comfort.',
          '<strong>Solo Travelers:</strong> Under government regulations, solo trekkers must have a licensed guide. Our private guide and porter arrangement ensures 100% safety, companionship, and personalized pacing.',
        ].join('\n\n'),
      },
      {
        id: 'extensions',
        icon: 'fast-forward',
        title: 'Extend Your Trip: Gosaikunda Lakes or Tamang Heritage Trail',
        content: [
          `If you have extra time in Nepal, you can easily combine the ${cleanTitle} with neighboring circuits:`,
          '<strong>Gosaikunda Lake Trek (+4–5 days):</strong> Divert at Thulo Syabru to climb to the holy alpine lakes of Gosaikunda (4,380 m), sacred to both Hindus and Buddhists.',
          '<strong>Helambu Circuit (+3–4 days):</strong> Cross the Laurebina Pass (4,610 m) from Gosaikunda and trek through the lush Sherpa villages of Helambu, walking all the way back to the Kathmandu rim at Sundarijal.',
          '<strong>Chitwan Jungle Safari (+3 days):</strong> Relax after your mountain trek with a sub-tropical wildlife safari in Chitwan National Park to see one-horned rhinos, Bengal tigers, and gharial crocodiles.',
        ].join('\n\n'),
      },
      {
        id: 'porter-weight',
        icon: 'briefcase',
        title: 'Porter Weight Limit and Trekking Luggage for Langtang Valley',
        content: [
          'We adhere strictly to ethical porter employment guidelines established by the International Porter Protection Group (IPPG):',
          'One porter is assigned to two trekkers, carrying a maximum combined weight of <strong>20 kg (10 kg / 22 lbs per trekker)</strong>. We provide a complimentary heavy-duty waterproof duffle bag for your porter luggage.',
          'You carry your own comfortable daypack (25–30 liters) containing daily essentials: water bottle, warm fleece, rain jacket, sunscreen, camera, lip balm, and personal medication. Excess city clothes and travel luggage can be stored for free in our secure Kathmandu office storage room.',
        ].join('\n\n'),
      },
      {
        id: 'helicopter',
        icon: 'mountain',
        title: 'Helicopter Options & Sightseeing in the Langtang Valley',
        content: [
          'For trekkers who want to bypass the return hike, we offer a <strong>Helicopter Return Upgrade from Kyanjin Gompa to Kathmandu</strong>.',
          'The 30-minute chartered flight lifts off directly from Kyanjin Gompa helipad, soaring over Langtang Lirung, Gosaikunda lakes, and forested ridges before landing in Kathmandu. This upgrade reduces your trek by 3 days while providing unforgettable aerial views.',
          'Charter costs range from USD 1,400 to USD 1,800 per private helicopter (seating up to 5 passengers), making it economical when split within a group.',
        ].join('\n\n'),
      },
      {
        id: 'responsible-trekking',
        icon: 'leaf',
        title: 'Responsible Trekking & Conservation in Langtang National Park',
        content: [
          "Langtang National Park is a fragile Himalayan ecological reserve. We practice strict 'Leave No Trace' principles:",
          '<strong>Plastic Waste Reduction:</strong> Avoid single-use disposable plastic water bottles. Carry reusable metal or Nalgene bottles and utilize water purification tablets, UV SteriPENs, or life straws.',
          '<strong>Flora & Fauna Protection:</strong> Never pick wild flowers, collect medicinal alpine herbs, or disturb wildlife (especially musk deer, tahr, and red pandas). Stay on designated trails to prevent soil erosion.',
          '<strong>Community Support:</strong> We employ local guides and porters from the Rasuwa and Langtang regions, patronize locally owned teahouses, and purchase local mountain products such as Kyanjin yak cheese.',
        ].join('\n\n'),
      },
      {
        id: 'guided-vs-independent',
        icon: 'user-plus',
        title: 'Independent vs. Guided Trekking in the Langtang Valley',
        content: [
          'Under regulations enacted by the Nepal Tourism Board, independent solo trekking without a licensed guide is restricted in national park regions. Trekking with a certified agency such as Namaste Hiking Trek ensures:',
          '<strong>Safety & Navigation:</strong> Your guide is trained in wilderness first aid, altitude sickness recognition, and route safety across changing weather.',
          '<strong>Permits & Logistics:</strong> We handle all TIMS registration, park checkpoint inspections, vehicle transfers, and lodge reservations in advance during peak spring and autumn months.',
          '<strong>Cultural Connection:</strong> Having a local guide bridges language barriers, introducing you to teahouse owners, Tamang traditions, and hidden viewpoints that independent travelers easily miss.',
        ].join('\n\n'),
      },
      {
        id: 'emergency',
        icon: 'alert-circle',
        title: 'Emergency & Evacuation Process',
        content: [
          'In the rare event of acute mountain sickness (AMS) or injury, our emergency protocols take effect immediately:',
          '<strong>Immediate Assessment:</strong> Your guide evaluates symptoms. For mild AMS, we pause ascent and administer rest, hydration, and medication if advised. If symptoms persist or worsen, immediate descent is initiated.',
          '<strong>Helicopter Evacuation:</strong> In severe cases (suspected HAPE or HACE), our Kathmandu headquarters coordinates emergency helicopter dispatch from Tribhuvan International Airport to Kyanjin Gompa or Langtang Village. Flight time is approximately 25 to 30 minutes in clear weather.',
          'Ensure your travel insurance policy explicitly covers emergency helicopter evacuation up to 5,000 meters.',
        ].join('\n\n'),
      },
      {
        id: 'money',
        icon: 'wallet',
        title: 'Money Exchange and Cash Planning for Langtang Trek',
        content: [
          'There are <strong>no reliable ATMs</strong> along the trekking trail beyond Dhunche and Syabrubesi, and mountain lodges do not accept credit cards.',
          'You must withdraw or exchange sufficient Nepalese Rupees (NPR) in Kathmandu before departure. We recommend budgeting approximately <strong>USD 15 to USD 25 (NPR 2,000–3,500) per person per day</strong> on the trail to cover hot showers, device charging, boiled drinking water, Wi-Fi, specialty coffee, snacks, and personal tipping.',
        ].join('\n\n'),
      },
      {
        id: 'booking-process',
        icon: 'calendar',
        title: `Cost and the Booking Process for ${cleanTitle}`,
        content: [
          `Our ${days}-day ${cleanTitle} starts at <strong>USD 590 per person</strong> on a full-board basis, with generous group discounts for parties of 2 to 8+ people.`,
          '<strong>How to Book:</strong> Select your preferred date from our live booking calendar, submit your inquiry, and pay a 20% deposit via our secure online card portal. The remaining balance can be settled upon arrival in Kathmandu via credit card or cash.',
          'We provide instant confirmation and open your personalized client portal where you can submit passport copies, insurance details, and dietary preferences.',
        ].join('\n\n'),
      },
      {
        id: 'tipping',
        icon: 'coins',
        title: 'Tipping Culture in Nepal',
        content: [
          "Tipping is customary in the Nepalese trekking industry and serves as a direct, meaningful expression of appreciation for your crew's hard work, mountain vigilance, and hospitality.",
          `While tipping remains entirely at your discretion, general guidelines recommend budgeting approximately <strong>10% to 15% of your total trip cost</strong> for the support crew. For an ${days}-day trek, a typical tip is USD 100–140 for the guide and USD 70–100 per porter from the group, handed out in separate tip envelopes on the final evening in Syabrubesi or Kathmandu.`,
        ].join('\n\n'),
      },
      {
        id: 'important-notes',
        icon: 'info',
        title: `Important Practical Notes for ${cleanTitle}`,
        content: [
          '<strong>Connectivity:</strong> Nepal Telecom (NTC) and Ncell provide intermittent mobile data coverage along the trail up to Kyanjin Gompa, though signals can drop inside the deeper forest canyon. Some lodges at Kyanjin offer paid satellite Wi-Fi cards (Everest Link / AirJaldi).',
          '<strong>Charging Devices:</strong> Teahouses charge fees (approx. NPR 200–500 per device or power bank) for solar/hydro charging. Bring a 20,000mAh power bank to remain self-sufficient.',
          '<strong>Drinking Water:</strong> Safe drinking water stations, boiled water, and filtration tablets should be used exclusively. Never drink untreated water directly from taps or streams.',
          '<strong>Flexibility:</strong> Mountain travel always requires flexibility regarding weather, trail pace, and road transfers. Our guides hold full authority to modify daily stages to ensure the safety and well-being of the group.',
        ].join('\n\n'),
      },
    ];
  }

  return [
    {
      id: 'accommodation',
      icon: 'bed',
      title: `Accommodation for the ${cleanTitle}`,
      content: [
        `On this ${days}-day itinerary, you stay ${hotelNights} nights in a quality 3-star hotel in Kathmandu (Thamel) and ${trailNights} nights in local mountain guesthouses and teahouses along the trekking trail.`,
        '<h5>What to expect in Kathmandu</h5>',
        'Twin-sharing rooms with private en-suite bathrooms, Wi-Fi, 24/7 hot water, and daily breakfast.',
        '<h5>What to expect in Mountain Teahouses</h5>',
        'Clean twin-bed rooms with mattresses, pillows, and blankets. Rooms are unheated, so a four-season sleeping bag is strongly recommended at higher camps. Dining halls are heated in the evenings by a central stove.',
      ].join('\n\n'),
    },
    {
      id: 'food',
      icon: 'utensils',
      title: `Available Food on the ${cleanTitle}`,
      content: [
        'Teahouse menus offer wholesome, freshly prepared meals along the route.',
        '<strong>Dal Bhat Tarkari:</strong> Steamed rice, spiced lentil soup, seasonal vegetable curry, and pickles with free refills.',
        '<strong>Other Meals:</strong> Fried rice, noodles, momo dumplings, garlic soup (great for acclimatization), Tibetan bread, porridge, muesli, and eggs.',
      ].join('\n\n'),
    },
    {
      id: 'best-time',
      icon: 'sun',
      title: `Best Time to Trek ${cleanTitle}`,
      content: [
        'The two prime trekking seasons are <strong>Spring (March to May)</strong> and <strong>Autumn (September to November)</strong>.',
        '<strong>Spring (March - May):</strong> Mild daytime temperatures, blooming rhododendron forests, and clear mornings.',
        '<strong>Autumn (September - November):</strong> Crisp post-monsoon mountain visibility, stable weather, and deep blue skies.',
        '<strong>Winter & Monsoon:</strong> Winter brings quiet trails and cold nights; monsoon brings lower-valley rain and lush green hills.',
      ].join('\n\n'),
    },
    {
      id: 'typical-day',
      icon: 'clock',
      title: `A Typical Day on the ${cleanTitle}`,
      content: [
        '<strong>Morning:</strong> Wake around 6:30–7:00 AM, pack duffle bags for porters, enjoy breakfast, and begin walking around 7:45–8:00 AM.',
        '<strong>Midday:</strong> Walk 3–4 hours with water and photo breaks, stopping around noon for a warm lunch.',
        '<strong>Afternoon:</strong> Walk 2–3 hours to reach the overnight lodge by mid-afternoon.',
        '<strong>Evening:</strong> Dinner in the warm dining hall around 6:30 PM, daily oxygen check by your guide, and next-day trail briefing.',
      ].join('\n\n'),
    },
    {
      id: 'permits',
      icon: 'file-text',
      title: `Permits Required for ${cleanTitle}`,
      content: [
        `All mandatory conservation/national park entry permits and TIMS registration cards required for the ${cleanTitle} are arranged in Kathmandu prior to departure.`,
        'Simply provide a clear passport copy and 2 passport-sized photographs on arrival.',
      ].join('\n\n'),
    },
    {
      id: 'acclimatization',
      icon: 'shield',
      title: `Acclimatization during the ${cleanTitle}`,
      content: [
        'Our itinerary is paced for steady, safe elevation gain with dedicated acclimatization stops and short recovery walks before reaching high viewpoints or passes.',
        'Guides carry pulse oximeters to monitor oxygen saturation (SpO2) twice daily and enforce the golden rules: walk slowly, stay hydrated (3–4 liters daily), and report any altitude symptoms early.',
      ].join('\n\n'),
    },
    {
      id: 'difficulty',
      icon: 'activity',
      title: `Difficulty and Physical Fitness Required for ${cleanTitle}`,
      content: [
        'Expect 5 to 7 hours of daily mountain walking on stone steps, forest trails, and alpine ridges.',
        '<strong>Recommended Preparation:</strong> Begin cardio and leg endurance training 6–8 weeks prior (stair climbing, hill walks with a 5–7 kg daypack, and trekking poles for descents).',
      ].join('\n\n'),
    },
    {
      id: 'culture',
      icon: 'compass',
      title: 'Cultural Insights & Local Mountain Traditions',
      content: [
        'Trekking through Himalayan villages offers deep insight into Buddhist and local mountain traditions.',
        '<strong>Sacred Etiquette:</strong> Always walk clockwise around mani walls, chortens, and stupas, and ask politely before photographing locals or monastery interiors.',
      ].join('\n\n'),
    },
    {
      id: 'route-alternatives',
      icon: 'map',
      title: `Route and Alternatives for ${cleanTitle}`,
      content: [
        `Our ${days}-day ${cleanTitle} balances cultural warm-up, gradual ascent, and scenic acclimatization.`,
        'Ask our team if you would like to shorten, extend, or combine this route with nearby valleys or heritage trails.',
      ].join('\n\n'),
    },
    {
      id: 'road-travel',
      icon: 'bus',
      title: 'Trailhead Transport & Travel Logistics',
      content: [
        'We coordinate private 4WD transfers, tourist coaches, or domestic mountain flights (depending on your chosen trailhead) with buffer planning for mountain weather and road conditions.',
      ].join('\n\n'),
    },
    {
      id: 'age-groups',
      icon: 'users',
      title: `${cleanTitle} for Families, Solo & Older Trekkers`,
      content: [
        '<strong>Families & Older Travelers:</strong> Pacing is customizable with porter luggage support and private vehicle options.',
        '<strong>Solo Travelers:</strong> Licensed local guide support ensures safety, navigation, and warm hospitality throughout the journey.',
      ].join('\n\n'),
    },
    {
      id: 'extensions',
      icon: 'fast-forward',
      title: 'Optional Trip Extensions in Nepal',
      content: [
        'Extend your trip with Chitwan National Park wildlife safaris, Pokhara lakeside relaxation, or Kathmandu Valley cultural tours.',
      ].join('\n\n'),
    },
    {
      id: 'porter-weight',
      icon: 'briefcase',
      title: 'Porter Weight Limit and Trekking Luggage',
      content: [
        'Following International Porter Protection Group (IPPG) standards, one porter carries a maximum combined weight of <strong>20 kg (10 kg per trekker)</strong> across two guests.',
        'You carry a 25–30L daypack with water, layers, camera, and essentials; extra city luggage stays stored safely in Kathmandu for free.',
      ].join('\n\n'),
    },
    {
      id: 'helicopter',
      icon: 'mountain',
      title: 'Helicopter Upgrades & Scenic Flights',
      content: [
        'Private helicopter charter upgrades or return flights can be arranged on request for tighter schedules or panoramic Himalayan sightseeing.',
      ].join('\n\n'),
    },
    {
      id: 'responsible-trekking',
      icon: 'leaf',
      title: 'Responsible Trekking & Conservation',
      content: [
        'Bring reusable water bottles and purification tablets to eliminate single-use plastic, stay on marked trails, and support locally owned teahouses and mountain crews.',
      ].join('\n\n'),
    },
    {
      id: 'guided-vs-independent',
      icon: 'user-plus',
      title: 'Independent vs. Guided Trekking',
      content: [
        'Trekking with a licensed guide provides wilderness first-aid oversight, smooth permit checkpoints, pre-booked lodges in peak seasons, and deeper cultural connection.',
      ].join('\n\n'),
    },
    {
      id: 'emergency',
      icon: 'alert-circle',
      title: 'Emergency & Helicopter Evacuation Process',
      content: [
        'Guides monitor symptoms continuously and coordinate immediate descent or emergency helicopter evacuation via our Kathmandu operations desk when required.',
        'Ensure your travel insurance covers high-altitude trekking and helicopter rescue.',
      ].join('\n\n'),
    },
    {
      id: 'money',
      icon: 'wallet',
      title: 'Money Exchange and Trail Cash Planning',
      content: [
        'Carry sufficient Nepalese Rupees (NPR) withdrawn in Kathmandu, as mountain lodges do not accept cards and trail ATMs are unreliable.',
        'Budget roughly <strong>USD 15–25 per person per day</strong> for hot showers, charging, Wi-Fi, boiled water, snacks, and tips.',
      ].join('\n\n'),
    },
    {
      id: 'booking-process',
      icon: 'calendar',
      title: `Cost and Booking Process for ${cleanTitle}`,
      content: [
        'Reserve your preferred departure with a 20% deposit and settle the balance upon arrival in Kathmandu. Group discounts apply automatically for 2+ trekkers.',
      ].join('\n\n'),
    },
    {
      id: 'tipping',
      icon: 'coins',
      title: 'Tipping Culture in Nepal',
      content: [
        'Tipping is discretionary and deeply appreciated by mountain guides and porters. A general guideline is <strong>10%–15% of total trip cost</strong> shared among your support crew at the end of the trek.',
      ].join('\n\n'),
    },
    {
      id: 'important-notes',
      icon: 'info',
      title: `Important Practical Notes for ${cleanTitle}`,
      content: [
        '<strong>Connectivity & Charging:</strong> Mobile data is intermittent and teahouses charge a small fee for solar/hydro charging — bring a 20,000mAh power bank.',
        '<strong>Drinking Water:</strong> Use boiled or purified water exclusively. Mountain schedules always require flexibility for weather and trail safety.',
      ].join('\n\n'),
    },
  ];
}
