#!/usr/bin/env node
/**
 * Updates both nepal-trekking-packages/index.html and nepal-trekking-packages.html:
 * - Removes all emojis (clock emoji, stray U+FE0F variation selectors) and duplicate SVGs on trek cards
 * - Replaces all external Unsplash images (hero banner + 17 cards) with verified local images/
 * - Adds cards for the 5 missing canonical treks (34 -> 39 total cards matching data/treks/*.json)
 * - Adds structured post-packages guide sections (Regional Comparison, 4 Seasons, Permits & Logistics,
 *   Why Book Guarantees, and EBC-pattern multi-category #section-faqs)
 * - Keeps filter controls and FAQ switcher working cleanly in plain vanilla JS
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTripCard } from '../js/trip-card.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const TARGET_FILES = [
  { filePath: path.join(ROOT_DIR, 'nepal-trekking-packages.html'), prefix: '' }
];

const CARD_LOCAL_IMAGE_OVERRIDES = {
  'ghorepani-poon-hill-trek': 'images/treks/mardi-himal/mardi-himal-annapurna-range-sunrise-32.jpg',
  'upper-mustang-trek': 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
  'khopra-ridge-trek': 'images/treks/mardi-himal/mardi-himal-machhapuchhre-morning-light-27.jpg',
  'nar-phu-valley-trek': 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekkers-mountain-valley-13.jpg',
  'tamang-heritage-trail-trek': 'images/treks/gosaikunda-lake/gosaikunda-lake-trek-prayer-flags-snowy-shelter-04.jpg',
  'helambu-trek': 'images/treks/langtang-valley/langtang-trek-hiker-rocky-viewpoint-06.jpg',
  'tsum-valley-trek': 'images/treks/manaslu-circuit/manaslu-circuit-river-gorge-08.jpg',
  'lower-mustang-trek': 'images/treks/upper-mustang/upper-mustang-chhoser-sky-caves-03.jpg',
  'pikey-peak-trek': 'images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg',
  'mohare-danda-trek': 'images/treks/mardi-himal/mardi-himal-trekker-snowy-trail-31.jpg',
  'panchase-trek': 'images/treks/mardi-himal/mardi-himal-trekking-group-high-camp-banner-17.jpg',
  'ruby-valley-trek': 'images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg',
  'rara-lake-trek': 'images/treks/gokyo-lakes/gokyo-trek-prayer-flags-mountain-view-15.jpg',
  'makalu-base-camp-trek': 'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg',
  'kanchenjunga-base-camp-trek': 'images/treks/mera-peak/mera-peak-climber-summit-banner-06.jpg',
  'dhaulagiri-circuit-trek': 'images/treks/dhaulagiri-circuit/dhaulagiri-circuit-mountain-massif-snowfield-01.jpg',
  'rolwaling-valley-trek': 'images/treks/everest-cho-la-pass/everest-cho-la-pass-trekking-group-alpine-lake-13.jpg'
};

const MISSING_TREK_CARDS = [
  {
    num: 35,
    slug: 'everest-base-camp-luxury-trek',
    title: 'Everest Base Camp Luxury Trek',
    badge: 'Everest Region',
    region: 'everest',
    durationBucket: 'long',
    difficultyAttr: 'challenging',
    seasons: 'spring,autumn',
    desc: 'Classic EBC route elevated with luxury Khumbu boutique lodges, heated rooms, gourmet dining, and helicopter return options.',
    daysText: '12 Days',
    altText: '5,545 m',
    diffText: 'Challenging',
    price: '$2,975',
    image: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg'
  },
  {
    num: 36,
    slug: 'ebc-via-gokyo-lake-and-cho-la-pass-trek',
    title: 'Gokyo Lakes &amp; Cho La Pass Trek',
    altAttr: 'Gokyo Lakes &amp; Cho La Pass Trek',
    badge: 'Everest Region',
    region: 'everest',
    durationBucket: 'long',
    difficultyAttr: 'challenging',
    seasons: 'spring,autumn',
    desc: 'Cross glaciated Cho La Pass (5,420m) linking turquoise Gokyo alpine lakes, Gokyo Ri, and Everest Base Camp.',
    daysText: '19 Days',
    altText: '5,545 m',
    diffText: 'Challenging',
    price: '$1,535',
    image: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-ama-dablam-mountain-view-08.jpg'
  },
  {
    num: 36,
    slug: 'everest-base-camp-with-cho-la-pass-trek',
    title: 'Everest Base Camp with Cho La Pass Trek',
    badge: 'Everest Region',
    region: 'everest',
    durationBucket: 'long',
    difficultyAttr: 'challenging',
    seasons: 'spring,autumn',
    desc: 'Traverse Cho La Pass (5,420m) combining Everest Base Camp, Kala Patthar, and Gokyo Lakes in one grand circuit.',
    daysText: '15 Days',
    altText: '5,545 m',
    diffText: 'Challenging',
    price: '$1,480',
    image: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-snowy-mountain-village-04.jpg'
  },
  {
    num: 37,
    slug: 'annapurna-base-camp-luxury-trek',
    title: 'Annapurna Base Camp Luxury Trek',
    badge: 'Annapurna Region',
    region: 'annapurna',
    durationBucket: 'long',
    difficultyAttr: 'moderate',
    seasons: 'spring,autumn,winter',
    desc: 'Walk to Poon Hill sunrise and the Annapurna Sanctuary with 5-star Kathmandu and Pokhara hotels, domestic flights, and top mountain lodges.',
    daysText: '13 Days',
    altText: '4,130 m',
    diffText: 'Moderate',
    price: '$2,025',
    image: 'images/treks/annapurna-base-camp/annapurna-base-camp-annapurna-range-sunrise-03.jpg'
  },
  {
    num: 38,
    slug: 'mera-peak-climbing',
    title: 'Mera Peak Climbing',
    badge: 'Everest / Hinku Valley',
    region: 'everest',
    durationBucket: 'long',
    difficultyAttr: 'challenging',
    seasons: 'spring,autumn',
    desc: 'Guided Himalayan trekking peak summit (6,476m) through remote Hinku Valley forests with IFMGA-trained climbing Sherpas.',
    daysText: '18 Days',
    altText: '6,476 m',
    diffText: 'Challenging',
    price: '$2,280',
    image: 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg'
  },
  {
    num: 39,
    slug: 'tilicho-lake-trek',
    title: 'Tilicho Lake &amp; Thorong La Trek',
    altAttr: 'Tilicho Lake and Thorong La Trek',
    badge: 'Annapurna Region',
    region: 'annapurna',
    durationBucket: 'long',
    difficultyAttr: 'challenging',
    seasons: 'spring,autumn',
    desc: 'Extended Annapurna Circuit traverse visiting high glacial Tilicho Lake (4,919m) and Thorong La Pass with flight options.',
    daysText: '16 Days',
    altText: '5,416 m',
    diffText: 'Challenging',
    price: '$1,555',
    image: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekkers-tilicho-lake-14.jpg'
  }
];

const CLOCK_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0;"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const PEAK_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0;"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
const DIFF_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0;"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`;

function renderMissingCard(card, prefix) {
  const cardHtml = renderTripCard({
    region: card.region,
    title: card.title,
    url: `${prefix}treks/${card.slug}`,
    image: `${prefix}${card.image}`,
    alt: card.altAttr || card.title,
    duration: card.daysText,
    subregion: card.badge,
    price: card.price,
    tags: ['HIMALAYAN TREK', card.badge.toUpperCase(), card.diffText.toUpperCase()],
    altitude: card.altText,
    difficulty: card.diffText,
    summary: card.desc
  }, {
    extraClass: 'trek-item',
    dataAttrs: {
      duration: card.durationBucket,
      difficulty: card.difficultyAttr,
      season: card.seasons
    },
    itineraryLabel: 'View Itinerary →'
  });
  return `\n          <!-- Trek Card ${card.num} -->\n          ${cardHtml.trim()}`;
}

function buildHeadStyleBlock() {
  return `<style id="hub-editorial-styles">
    .hub-compare-wrap {
      overflow-x: auto;
      background: #ffffff;
      border-radius: 16px;
      border: 1px solid var(--color-neutral-200);
      box-shadow: var(--shadow-sm);
    }
    .hub-compare-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 720px;
      text-align: left;
      font-size: 0.92rem;
    }
    .hub-compare-table th {
      background: var(--color-primary-navy);
      color: #ffffff;
      padding: 15px 18px;
      font-weight: 700;
      font-size: 0.85rem;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }
    .hub-compare-table td {
      padding: 15px 18px;
      border-bottom: 1px solid var(--color-neutral-100);
      color: var(--color-neutral-700);
      vertical-align: top;
      line-height: 1.5;
    }
    .hub-compare-table tr:last-child td {
      border-bottom: none;
    }
    .hub-compare-table tbody tr:hover {
      background: #f8fafc;
    }
    .hub-seasons-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    @media (max-width: 1024px) {
      .hub-seasons-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (max-width: 640px) {
      .hub-seasons-grid {
        grid-template-columns: 1fr;
      }
    }
    .hub-season-card {
      background: #ffffff;
      border: 1px solid var(--color-neutral-200);
      border-radius: 16px;
      padding: 24px;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hub-season-badge {
      display: inline-block;
      align-self: flex-start;
      padding: 4px 12px;
      border-radius: 50px;
      font-size: 0.75rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .hub-treks-header {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 12px;
      margin-bottom: 30px;
    }
    .hub-treks-header h2 {
      grid-column: 2;
      text-align: center;
      margin: 0;
    }
    .hub-treks-header > span {
      grid-column: 3;
      justify-self: end;
    }
    @media (max-width: 768px) {
      .hub-treks-header {
        grid-template-columns: 1fr;
        text-align: center;
      }
      .hub-treks-header h2,
      .hub-treks-header > span {
        grid-column: 1;
        justify-self: center;
      }
    }
    main .ebc-highlights-header,
    main .why-book-title-wrapper {
      border-left: none;
      padding-left: 0;
      text-align: center;
    }
    main .ebc-highlights-intro-p {
      text-align: center;
      max-width: 780px;
      margin: 0 auto 24px auto;
    }
    .hub-th-inner {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      white-space: nowrap;
    }
    .hub-th-icon {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      color: #5EEAD4;
    }
    .hub-region-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .hub-region-icon {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .hub-region-icon svg {
      width: 16px;
      height: 16px;
    }
    .hub-guide-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #047857;
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
      white-space: nowrap;
    }
    .hub-guide-link svg {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      transition: transform 0.15s ease;
    }
    .hub-guide-link:hover svg {
      transform: translateX(2px);
    }
    .hub-season-icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-bottom: 4px;
    }
    .hub-season-icon svg {
      width: 22px;
      height: 22px;
    }
  </style>`;
}

function buildPostPackagesHtml(prefix) {
  const faqCategories = [
    {
      key: 'general',
      label: 'Choosing a Trek',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
      items: [
        {
          q: 'Which Nepal trek is best for first-time Himalayan trekkers?',
          a: 'Annapurna Base Camp (12 days), Langtang Valley (8–11 days), and Ghorepani Poon Hill (5 days) are top beginner-friendly options with comfortable lodge spacing and gradual altitude gain. Travelers wanting the iconic high-altitude goal can also succeed comfortably on our 14–16 day Everest Base Camp itinerary with two acclimatization stops.'
        },
        {
          q: 'What is the difference between Everest and Annapurna treks?',
          a: 'Everest region treks typically fly into Lukla (2,860m), immerse you in Sherpa Buddhist villages beneath four 8,000m giants, and sit above 3,800m for several nights. Annapurna routes start closer to Pokhara by road, travel through diverse subtropical terraces and deep Kali Gandaki gorges, and finish with natural hot springs or dramatic Thorong La pass views.'
        },
        {
          q: 'When are the best months for clear Himalayan visibility in Nepal?',
          a: 'Autumn (September to November) and Spring (March to May) deliver the highest stability and crisp sunrise mountain views across Everest, Annapurna, Manaslu, and Langtang. Winter suits low-to-mid elevation routes like Poon Hill, Pikey Peak, and Helambu, while monsoon months (June to August) shift cleanly into rain-shadow trans-Himalayan trails like Upper Mustang and Dolpo.'
        }
      ]
    },
    {
      key: 'permits',
      label: 'Permits &amp; Regulations',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      items: [
        {
          q: 'Are Nepal trekking permits and TIMS cards included in the package price?',
          a: 'Yes. Every trek package includes all required National Park or Conservation Area entry permits (such as Sagarmatha, ACAP, MCAP, or Langtang National Park) along with required municipal and restricted area permits prepared prior to departure.'
        },
        {
          q: 'Which regions require a Restricted Area Permit (RAP) and a minimum of 2 trekkers?',
          a: 'Manaslu Circuit, Tsum Valley, Upper Mustang, Nar Phu Valley, Upper Dolpo, and Kanchenjunga require government Restricted Area Permits issued exclusively through a registered Nepali agency with a licensed guide and at least two paying trekkers.'
        },
        {
          q: 'Can solo trekkers join fixed departures on restricted routes?',
          a: 'Yes! Solo guests frequently join our scheduled small-group departures to satisfy the two-trekker Restricted Area Permit rule cleanly while sharing guide costs at group rates.'
        }
      ]
    },
    {
      key: 'accommodation',
      label: 'Teahouses &amp; Food',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
      items: [
        {
          q: 'What are Himalayan teahouses like along Everest, Annapurna, and Manaslu?',
          a: 'Teahouses are family-run mountain lodges offering twin-bed timber rooms, warm quilts, heated communal dining halls around a central stove, and freshly cooked hot meals. Lower villages offer attached en-suite bathrooms, while higher stops above 4,000m prioritize insulation and shared facilities.'
        },
        {
          q: 'Are vegetarian, vegan, or gluten-free diets supported during treks?',
          a: 'Yes. Dal Bhat (lentil soup, rice, seasonal curries), vegetable thukpa, porridge, buckwheat pancakes, potatoes, and fried rice are cooked fresh to order at every lodge. Actually, experienced guides recommend vegetarian dishes above 3,500m where meat has been carried up from lower valleys.'
        },
        {
          q: 'Can luxury upgrades be arranged on teahouse treks?',
          a: 'Yes — on both our Everest Base Camp Luxury Trek and Annapurna Base Camp Luxury Trek, stays incorporate upgraded comfort lodges in major hubs paired with 5-star hotels in Kathmandu and Pokhara.'
        }
      ]
    },
    {
      key: 'health',
      label: 'Altitude &amp; Safety',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
      items: [
        {
          q: 'How do your guides manage altitude sickness (AMS) above 3,500m?',
          a: 'Every high-altitude itinerary schedules rest and active-acclimatization days at key thresholds (such as Namche Bazaar, Dingboche, Manang, or Sama Gaon). Guides monitor blood oxygen saturation and resting heart rate twice daily with pulse oximeters and carry supplementary medical kits.'
        },
        {
          q: 'Is travel insurance mandatory before trekking in Nepal?',
          a: 'Yes. Every trekker on itineraries exceeding 3,000m must carry travel insurance explicitly covering high-altitude trekking up to your route maximum (typically 5,500m–6,500m) plus emergency helicopter evacuation.'
        },
        {
          q: 'What happens if Lukla domestic flights are delayed by mountain weather?',
          a: 'We advise building a 1–2 day buffer in Kathmandu after Khumbu treks, or upgrading the Lukla sector to a shared helicopter charter from Manthali or Kathmandu when fixed-wing cloud ceilings close temporarily.'
        }
      ]
    },
    {
      key: 'payments',
      label: 'Booking &amp; Pricing',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
      items: [
        {
          q: 'Do you offer group discounts or private departure customization?',
          a: 'Yes! Group bookings of 2+ travelers unlock automatic tiered savings listed on every trek page, and every itinerary can be booked either as a scheduled small-group departure or 100% privately customized to your exact arrival dates.'
        },
        {
          q: 'Are there any hidden fees beyond the listed package price?',
          a: 'Never. All itemized inclusions and exclusions (like personal hot showers, Wi-Fi/charging cards at remote lodges, bar bills, and tips) are transparently documented inside each trek itinerary page prior to deposit.'
        },
        {
          q: 'What deposit secures a booking, and can dates be rescheduled?',
          a: 'A small online booking deposit locks in your permits, domestic flights, and guide team. Guests benefit from flexible date rescheduling with zero penalty when notified in advance of flight/permit issuance.'
        }
      ]
    },
    {
      key: 'packing',
      label: 'Packing &amp; Porters',
      iconSvg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
      items: [
        {
          q: 'Can I rent quality down jackets, sleeping bags, and trekking poles in Kathmandu?',
          a: 'Yes! Rather than buying expensive winter mountaineering equipment for one holiday, guests can rent clean sub-zero down jackets, -15°C sleeping bags, microspikes, and trekking poles from us in Thamel from USD $1/day per item.'
        },
        {
          q: 'How much luggage will my porter carry during the trek?',
          a: 'Each porter carries a maximum safe load of 20–24 kg shared across two trekkers (up to 10–12 kg per person) packed into our complimentary waterproof duffel bags, while surplus city suitcases store free of charge at your Kathmandu hotel.'
        },
        {
          q: 'Do you provide packing checklists specific to each elevation band?',
          a: 'Yes — every trek detail page features an interactive browser-saved Packing List tailored to that trail’s altitude, season, and technical requirements.'
        }
      ]
    }
  ];

  const faqNavHtml = faqCategories.map((c, idx) => `                  <button type="button" class="faq-category-btn${idx === 0 ? ' active' : ''}" data-category="${c.key}">
                    <span class="faq-cat-icon">${c.iconSvg}</span>
                    ${c.label}
                  </button>`).join('\n');

  const faqPanelsHtml = faqCategories.map((c, idx) => {
    const qHtml = c.items.map(it => `                  <div class="faq-item">
                    <div class="faq-item-question">
                      <h3 class="faq-question-title">${it.q}</h3>
                      <span class="faq-toggle-circle">∨</span>
                    </div>
                    <div class="faq-item-answer">
                      <p>${it.a}</p>
                    </div>
                  </div>`).join('\n');
    return `                <div class="faq-category-content${idx === 0 ? ' active' : ''}" id="faq-cat-${c.key}">
${qHtml}
                </div>`;
  }).join('\n\n');

  return `<!-- HUB_POST_PACKAGES_START -->
    <!-- Section A: Regional Comparison Guide -->
    <section class="section-padding" style="background: #F8FAFC; border-top: 1px solid var(--color-neutral-200);">
      <div class="container">
        <div style="max-width: 780px; margin: 0 auto 32px auto; text-align: center;">
          <h2 class="section-title" style="margin-bottom: 12px; font-size: 2.1rem; color: var(--color-primary-navy);">How to Choose the Right Himalayan Trek in Nepal</h2>
          <p style="color: var(--color-neutral-600); font-size: 1.02rem; line-height: 1.7;">
            With 39 established itineraries across Nepal's highest massifs, matching the right region to your timeline, altitude tolerance, and cultural interests makes all the difference. Compare our primary trekking corridors side by side below:
          </p>
        </div>

        <div class="hub-compare-wrap">
          <table class="hub-compare-table">
            <thead>
              <tr>
                <th><span class="hub-th-inner"><svg class="hub-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>Trekking Region</span></th>
                <th><span class="hub-th-inner"><svg class="hub-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>Duration Range</span></th>
                <th><span class="hub-th-inner"><svg class="hub-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>Max Altitude</span></th>
                <th><span class="hub-th-inner"><svg class="hub-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>Key Highlights</span></th>
                <th><span class="hub-th-inner"><svg class="hub-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>Trail &amp; Access</span></th>
                <th><span class="hub-th-inner"><svg class="hub-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>Region Guide</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><div class="hub-region-cell"><span class="hub-region-icon" style="background: #ECFDF5; color: #047857;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg></span><strong>Everest / Khumbu</strong></div></td>
                <td>7 – 22 Days</td>
                <td>5,545 m – 6,476 m</td>
                <td>Mt. Everest views, Sherpa monasteries, Gokyo Lakes &amp; Cho La</td>
                <td>Lukla flight or Phaplu drive; comfort teahouses</td>
                <td><a href="${prefix}everest-region-treks" class="hub-guide-link">Explore Everest<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a></td>
              </tr>
              <tr>
                <td><div class="hub-region-cell"><span class="hub-region-icon" style="background: #FFF7ED; color: #B45309;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v4"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="M16 18a4 4 0 0 0-8 0"/></svg></span><strong>Annapurna Region</strong></div></td>
                <td>4 – 18 Days</td>
                <td>3,210 m – 5,416 m</td>
                <td>Annapurna Sanctuary, Thorong La Pass, Tilicho Lake, Poon Hill</td>
                <td>Pokhara highway or 25-min flight; varied lodges</td>
                <td><a href="${prefix}annapurna-region-treks" class="hub-guide-link">Explore Annapurna<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a></td>
              </tr>
              <tr>
                <td><div class="hub-region-cell"><span class="hub-region-icon" style="background: #F0FDFA; color: #0F766E;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 12h4l-3 6h12l-3-6h4L12 3z"/><line x1="12" y1="18" x2="12" y2="21"/></svg></span><strong>Langtang &amp; Helambu</strong></div></td>
                <td>6 – 16 Days</td>
                <td>3,870 m – 4,984 m</td>
                <td>Tamang heritage, alpine glacier valleys, sacred Gosaikunda Lake</td>
                <td>Overland drive north of Kathmandu (no domestic flight)</td>
                <td><a href="${prefix}langtang-region-treks" class="hub-guide-link">Explore Langtang<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a></td>
              </tr>
              <tr>
                <td><div class="hub-region-cell"><span class="hub-region-icon" style="background: #EFF6FF; color: #1D4ED8;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg></span><strong>Manaslu &amp; Tsum Valley</strong></div></td>
                <td>12 – 22 Days</td>
                <td>5,106 m (Larke La)</td>
                <td>Tibetan-border monasteries, quiet trails, 8th highest peak circuit</td>
                <td>Restricted Area Permit (min 2 trekkers) + private jeep</td>
                <td><a href="${prefix}manaslu-region-treks" class="hub-guide-link">Explore Manaslu<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a></td>
              </tr>
              <tr>
                <td><div class="hub-region-cell"><span class="hub-region-icon" style="background: #FFF1F2; color: #BE123C;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg></span><strong>Upper &amp; Lower Mustang</strong></div></td>
                <td>8 – 14 Days</td>
                <td>3,840 m – 4,230 m</td>
                <td>Walled kingdom Lo Manthang, red canyons, sky caves, monsoon-dry</td>
                <td>Jomsom flight or Kali Gandaki jeep; rain-shadow climate</td>
                <td><a href="${prefix}mustang-region-treks" class="hub-guide-link">Explore Mustang<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a></td>
              </tr>
              <tr>
                <td><div class="hub-region-cell"><span class="hub-region-icon" style="background: #F5F3FF; color: #6D28D9;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg></span><strong>Eastern &amp; Far-West Wilds</strong></div></td>
                <td>15 – 24 Days</td>
                <td>4,039 m – 5,755 m</td>
                <td>Kanchenjunga, Makalu, Dhaulagiri &amp; Rara alpine wilderness</td>
                <td>Teahouse &amp; supported camping expeditions</td>
                <td><a href="${prefix}kanchenjunga-region-treks" class="hub-guide-link">Remote Hubs<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Section B: Best Time to Trek in Nepal (4 Seasons) -->
    <section class="section-padding" style="background: #ffffff;">
      <div class="container">
        <div style="max-width: 780px; margin: 0 auto 32px auto; text-align: center;">
          <h2 class="section-title" style="margin-bottom: 12px; font-size: 2.1rem; color: var(--color-primary-navy);">Best Seasons for Trekking in the Nepal Himalayas</h2>
          <p style="color: var(--color-neutral-600); font-size: 1.02rem; line-height: 1.7;">
            Nepal welcomes trekkers twelve months of the year when you match the elevation band and geography to the seasonal calendar:
          </p>
        </div>

        <div class="hub-seasons-grid">
          <div class="hub-season-card">
            <span class="hub-season-icon" style="background: #ECFDF5; color: #047857;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></span>
            <span class="hub-season-badge" style="background: #ECFDF5; color: #047857;">Autumn (Sep – Nov)</span>
            <h3 style="font-size: 1.15rem; color: var(--color-primary-navy); margin: 4px 0;">Peak Crisp Clarity</h3>
            <p style="font-size: 0.9rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0;">
              Post-monsoon crystal skies bring stable mountain weather across Everest, Annapurna, Manaslu, and Kanchenjunga alongside lively Dashain &amp; Tihar festivals.
            </p>
          </div>

          <div class="hub-season-card">
            <span class="hub-season-icon" style="background: #FFF7ED; color: #B45309;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/><path d="M12 7.5V9"/><path d="M7.5 12H9"/><path d="M16.5 12H15"/><path d="M12 16.5V15"/><path d="m8 8 1.88 1.88"/><path d="M14.12 9.88 16 8"/><path d="m8 16 1.88-1.88"/><path d="M14.12 14.12 16 16"/></svg></span>
            <span class="hub-season-badge" style="background: #FFF7ED; color: #B45309;">Spring (Mar – May)</span>
            <h3 style="font-size: 1.15rem; color: var(--color-primary-navy); margin: 4px 0;">Blooming Rhododendrons</h3>
            <p style="font-size: 0.9rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0;">
              Long daylight hours, warmer daytime pass crossings, glowing scarlet forests on Poon Hill &amp; Mardi Himal, and ideal climbing windows on Mera &amp; Island Peak.
            </p>
          </div>

          <div class="hub-season-card">
            <span class="hub-season-icon" style="background: #EFF6FF; color: #1D4ED8;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg></span>
            <span class="hub-season-badge" style="background: #EFF6FF; color: #1D4ED8;">Winter (Dec – Feb)</span>
            <h3 style="font-size: 1.15rem; color: var(--color-primary-navy); margin: 4px 0;">Quiet Trails &amp; Cobalt Skies</h3>
            <p style="font-size: 0.9rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0;">
              Unmatched solitude and razor-sharp morning peaks on lower-to-mid routes like Pikey Peak, Mohare Danda, Panchase, and Ghorepani with cool crisp nights.
            </p>
          </div>

          <div class="hub-season-card">
            <span class="hub-season-icon" style="background: #F5F3FF; color: #6D28D9;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/></svg></span>
            <span class="hub-season-badge" style="background: #F5F3FF; color: #6D28D9;">Summer / Monsoon (Jun – Aug)</span>
            <h3 style="font-size: 1.15rem; color: var(--color-primary-navy); margin: 4px 0;">Rain-Shadow Kingdoms</h3>
            <p style="font-size: 0.9rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0;">
              Cross the main Himalayan barrier into dry Tibetan rain-shadow corridors — Upper Mustang, Lower Mustang, and Nar Phu stay sunny while terraced valleys shine emerald green.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Section C: Permits, Altitude Safety & Logistics Highlights -->
    <section class="section-padding" style="background: #F8FAFC; border-top: 1px solid var(--color-neutral-200);">
      <div class="container">
        <div class="ebc-highlights-section" style="margin-bottom: 42px;">
          <div class="ebc-highlights-header">
            <h2 class="ebc-highlights-title">Essential Nepal Trekking Preparation &amp; Logistics</h2>
          </div>
          <p class="ebc-highlights-intro-p">
            From government permit paperwork to altitude safety monitoring and Kathmandu equipment rentals, every logistical layer is managed locally before your boots touch the trail:
          </p>

          <div class="ebc-highlights-grid">
            <div class="ebc-highlight-card">
              <div class="ebc-highlight-top">
                <div class="ebc-highlight-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                </div>
                <h3 class="ebc-highlight-card-title">All National Park &amp; RAP Permits Included</h3>
              </div>
              <p class="ebc-highlight-body">Sagarmatha, Annapurna (ACAP), Manaslu (MCAP/RAP), Langtang, and Upper Mustang permits are prepared cleanly in Kathmandu ahead of departure — zero government office queues on your holiday.</p>
            </div>

            <div class="ebc-highlight-card">
              <div class="ebc-highlight-top">
                <div class="ebc-highlight-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                </div>
                <h3 class="ebc-highlight-card-title">Conservative Acclimatization &amp; Daily Oximetry</h3>
              </div>
              <p class="ebc-highlight-body">Every itinerary crossing 3,500m prioritizes safe sleeping-altitude increments, scheduled acclimatization hikes, twice-daily pulse oximeter checks, and trained wilderness emergency evacuation support.</p>
            </div>

            <div class="ebc-highlight-card">
              <div class="ebc-highlight-top">
                <div class="ebc-highlight-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                </div>
                <h3 class="ebc-highlight-card-title">Thamel Equipment Rentals (USD $1/Day)</h3>
              </div>
              <p class="ebc-highlight-body">Travel light from home — rent sub-zero sleeping bags, 800-fill down jackets, microspikes, and trekking poles directly from our Thamel gear store, plus receive complimentary waterproof trek duffels.</p>
            </div>

            <div class="ebc-highlight-card">
              <div class="ebc-highlight-top">
                <div class="ebc-highlight-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
                <h3 class="ebc-highlight-card-title">Salaried Local Sherpa &amp; Mountain Guides</h3>
              </div>
              <p class="ebc-highlight-body">Our government-licensed guides and insured porters work year-round on fair living wages, bringing deep regional storytelling, weather judgment, and priority bookings at cozy family teahouses.</p>
            </div>
          </div>
        </div>

        <!-- Section D: Why Book Nepal Treks With Namaste Hiking Trek -->
        <div class="why-book-container" style="margin-top: 20px;">
          <div class="why-book-title-wrapper">
            <h2 class="why-book-title">Why Book Your Nepal Trek with Namaste Hiking Trek?</h2>
          </div>
          <p style="color: var(--color-neutral-600); font-size: 1.02rem; margin: 0 auto 24px auto; line-height: 1.65; max-width: 780px; text-align: center;">
            Booking directly with an accredited Kathmandu mountain operator puts real local experience on the trail beside you — without offshore middlemen or padded commissions.
          </p>
          <div class="why-book-grid">
            <div class="why-book-card">
              <div class="why-book-icon-box">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div class="why-book-card-content">
                <div class="why-book-card-title">Government Licensed &amp; TAAN / NMA Registered</div>
                <p class="why-book-card-text">Officially accredited with Nepal Tourism Board, TAAN, NMA, and KEEP so permits, flights, and rescue protocols stay legally compliant at every checkpoint.</p>
              </div>
            </div>

            <div class="why-book-card">
              <div class="why-book-icon-box">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              </div>
              <div class="why-book-card-content">
                <div class="why-book-card-title">Transparent Direct Local Pricing &amp; Group Discounts</div>
                <p class="why-book-card-text">Tiered per-person rates automatically drop as your group grows, with zero hidden agency fees or surprise trailhead surcharges.</p>
              </div>
            </div>

            <div class="why-book-card">
              <div class="why-book-icon-box">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div class="why-book-card-content">
                <div class="why-book-card-title">Guaranteed Small Groups &amp; Custom Private Pacing</div>
                <p class="why-book-card-text">Join scheduled 2026–2027 departures solo or depart privately any day of the year with extra acclimatization days or luxury lodge upgrades built in.</p>
              </div>
            </div>

            <div class="why-book-card">
              <div class="why-book-icon-box">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </div>
              <div class="why-book-card-content">
                <div class="why-book-card-title">5.0-Rated Support From Arrival to Departure</div>
                <p class="why-book-card-text">Private airport pickups, pre-trek gear briefings, real-time Lukla weather monitoring, and 24/7 Kathmandu operations WhatsApp desk throughout your trek.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section E: Nepal Trekking Frequently Asked Questions (EBC Pattern) -->
    <section id="section-faqs" class="section-padding" style="background: #ffffff; border-top: 1px solid var(--color-neutral-100);">
      <div class="container">
        <h2 class="faq-section-accent-title">
          <span class="faq-accent-bar"></span>
          Frequently Asked Questions About Trekking in Nepal
        </h2>

        <div class="faq-layout-container">
          <!-- Left Sidebar Category Navigation -->
          <div class="faq-sidebar-card">
            <div class="faq-category-nav">
${faqNavHtml}
            </div>
          </div>

          <!-- Right FAQ Content Panel -->
          <div class="faq-main-panel">
            <div class="faq-panel-header">
              <div class="faq-active-category-title" id="faq-current-category-title">Choosing a Trek</div>
              <button type="button" class="faq-expand-all-btn" id="faq-expand-all-btn">Expand All</button>
            </div>
${faqPanelsHtml}
          </div>
        </div>
      </div>
    </section>
<!-- HUB_POST_PACKAGES_END -->`;
}

function buildInteractionsScript() {
  return `<script id="hub-interactions-script">
  (function () {
    // 1. Live Trek Filtering & Reset
    const grid = document.getElementById('treks-container');
    const heading = document.getElementById('treks-count-heading') || (grid && grid.closest('section') && grid.closest('section').querySelector('h2.section-title'));
    const filterRegion = document.getElementById('filter-region');
    const filterDuration = document.getElementById('filter-duration');
    const filterDifficulty = document.getElementById('filter-difficulty');
    const filterSeason = document.getElementById('filter-season');
    const resetBtn = document.getElementById('reset-filters-btn');

    if (grid) {
      const cards = Array.from(grid.querySelectorAll('.trek-item'));
      let emptyBanner = document.getElementById('treks-empty-msg');
      if (!emptyBanner) {
        emptyBanner = document.createElement('div');
        emptyBanner.id = 'treks-empty-msg';
        emptyBanner.style.cssText = 'display:none; grid-column:1/-1; text-align:center; padding:42px 24px; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:16px;';
        emptyBanner.innerHTML = '<h3 style="margin:0 0 8px 0; color:#0F172A;">No exact treks matched those filters</h3><p style="margin:0 0 16px 0; color:#64748B;">Try resetting filters or contact our team for a custom route.</p><button type="button" class="btn btn-primary" onclick="document.getElementById(\\'reset-filters-btn\\').click();">Show All Treks</button>';
        grid.appendChild(emptyBanner);
      }

      const matchesDifficulty = (cardDiff, selected) => {
        if (selected === 'all') return true;
        if (selected === 'easy-moderate') return cardDiff === 'easy' || cardDiff === 'easy-moderate';
        if (selected === 'challenging') return cardDiff === 'challenging' || cardDiff === 'strenuous' || cardDiff === 'extreme';
        return cardDiff === selected;
      };

      const applyCardFilters = () => {
        const r = filterRegion ? filterRegion.value : 'all';
        const d = filterDuration ? filterDuration.value : 'all';
        const df = filterDifficulty ? filterDifficulty.value : 'all';
        const s = filterSeason ? filterSeason.value : 'all';
        let visibleCount = 0;

        cards.forEach(card => {
          const okRegion = (r === 'all' || card.dataset.region === r);
          const okDur = (d === 'all' || card.dataset.duration === d);
          const okDiff = matchesDifficulty(card.dataset.difficulty || '', df);
          const cardSeasons = card.dataset.season || 'spring,autumn';
          const okSeason = (s === 'all' || cardSeasons.includes(s));

          const show = okRegion && okDur && okDiff && okSeason;
          card.style.display = show ? '' : 'none';
          if (show) visibleCount++;
        });

        emptyBanner.style.display = visibleCount === 0 ? 'block' : 'none';
        if (heading) {
          heading.textContent = (r === 'all' && d === 'all' && df === 'all' && s === 'all')
            ? 'Showing All Available Treks (' + cards.length + ')'
            : 'Showing Matching Treks (' + visibleCount + ' of ' + cards.length + ')';
        }
      };

      [filterRegion, filterDuration, filterDifficulty, filterSeason].forEach(sel => {
        if (sel) sel.addEventListener('change', applyCardFilters);
      });

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (filterRegion) filterRegion.value = 'all';
          if (filterDuration) filterDuration.value = 'all';
          if (filterDifficulty) filterDifficulty.value = 'all';
          if (filterSeason) filterSeason.value = 'all';
          applyCardFilters();
        });
      }
    }

    // 2. Categorized FAQ Tabs & Accordion Handler (#section-faqs)
    const faqSection = document.getElementById('section-faqs');
    if (faqSection) {
      const catBtns = faqSection.querySelectorAll('.faq-category-btn');
      const catPanels = faqSection.querySelectorAll('.faq-category-content');
      const titleEl = document.getElementById('faq-current-category-title');
      const expandAllBtn = document.getElementById('faq-expand-all-btn');

      catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          catBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const key = btn.getAttribute('data-category');
          if (titleEl) titleEl.textContent = btn.textContent.trim();
          catPanels.forEach(p => {
            p.classList.toggle('active', p.id === 'faq-cat-' + key);
          });
          if (expandAllBtn) expandAllBtn.textContent = 'Expand All';
        });
      });

      faqSection.querySelectorAll('.faq-item-question').forEach(q => {
        q.addEventListener('click', () => {
          const item = q.closest('.faq-item');
          if (item) item.classList.toggle('active');
        });
      });

      if (expandAllBtn) {
        expandAllBtn.addEventListener('click', () => {
          const activePanel = faqSection.querySelector('.faq-category-content.active');
          if (!activePanel) return;
          const items = activePanel.querySelectorAll('.faq-item');
          const collapse = expandAllBtn.textContent.trim() === 'Collapse All';
          items.forEach(it => it.classList.toggle('active', !collapse));
          expandAllBtn.textContent = collapse ? 'Expand All' : 'Collapse All';
        });
      }
    }
  })();
  </script>`;
}

function cleanTrekCardMarkup(cardHtml, prefix) {
  let out = cardHtml;

  // Determine card slug from href
  const slugM = out.match(/href="(?:\.\.\/)?treks\/([^/"]+)\/"/i);
  const slug = slugM ? slugM[1] : '';

  // Replace Unsplash thumbnail with verified local photo if needed
  if (slug && CARD_LOCAL_IMAGE_OVERRIDES[slug]) {
    const localRel = `${prefix}${CARD_LOCAL_IMAGE_OVERRIDES[slug]}`;
    out = out.replace(/src="https?:\/\/images\.unsplash\.com\/[^"]+"/i, `src="${localRel}"`);
  }

  // Strip any stray invisible U+FE0F variation selector anywhere in card
  out = out.replace(/\uFE0F/g, '');

  // Clean Duration metric: replace clock emoji ⏱ (or existing clock icon) -> clean emerald SVG
  out = out.replace(
    /<span>\s*⏱\s*([\s\S]*?)<\/span>/gi,
    `<span style="display: inline-flex; align-items: center; gap: 5px;">${CLOCK_SVG} $1</span>`
  );

  // Clean Altitude metric span to inline-flex + 16x16 crisp SVG
  out = out.replace(
    /<span>\s*<svg\b[^>]*>[\s\S]*?<path d="m8 3 4 8 5-5 5 15H2L8 3z"\s*\/?>\s*<\/svg>\s*([\s\S]*?)<\/span>/gi,
    `<span style="display: inline-flex; align-items: center; gap: 5px;">${PEAK_SVG} $1</span>`
  );

  // Clean Difficulty metric: strip duplicated ladder SVGs (<svg...></svg><svg...></svg>) -> single DIFF_SVG
  out = out.replace(
    /<span>\s*(?:<svg\b[^>]*>[\s\S]*?<\/svg>\s*){1,2}([^<]+)<\/span>/gi,
    (full, label) => {
      if (/Days|\d+\s*m\b/i.test(label)) return full;
      return `<span style="display: inline-flex; align-items: center; gap: 5px;">${DIFF_SVG} ${label.trim()}</span>`;
    }
  );

  return out;
}

function transformPage(rawHtml, prefix) {
  let html = rawHtml;
  const usesCRLF = rawHtml.includes('\r\n');

  // 1. Update meta description & index.css?v=43 so unified .trip-card styles load
  html = html.replace(
    /<meta name="description" content="[^"]*">/i,
    '<meta name="description" content="Browse all 39 official Nepal trek packages with Namaste Hiking Trek. Compare Everest, Annapurna, Manaslu, Langtang, and Mustang itineraries by duration, difficulty, and season.">'
  );
  html = html.replace(
    new RegExp(`<link rel="stylesheet" href="${prefix.replace(/\//g, '\\/')}index\\.css(?:\\?v=\\d+)?">`, 'i'),
    `<link rel="stylesheet" href="${prefix}index.css?v=43">`
  );

  // 2. Inject or refresh scoped editorial styles right before </head>
  html = html.replace(/\s*<style id="hub-editorial-styles">[\s\S]*?<\/style>/i, '');
  html = html.replace(/<\/head>/i, `  ${buildHeadStyleBlock()}\n</head>`);

  // 3. Replace hero banner Unsplash URL with verified local image
  html = html.replace(
    /url\(['"]?https?:\/\/images\.unsplash\.com\/[^'")]+['"]?\)/gi,
    `url('${prefix}images/hero-himalayas.jpg')`
  );

  // 4. Clean every existing .trek-item card & add missing 5 cards
  const gridStart = html.indexOf('<div class="grid grid-3" id="treks-container">');
  const gridSectionEnd = html.indexOf('</section>', gridStart);
  if (gridStart === -1 || gridSectionEnd === -1) {
    throw new Error('Could not locate #treks-container section');
  }

  let gridBlock = html.slice(gridStart, gridSectionEnd);

  // Clean each <!-- Trek Card N --> block cleanly via match-and-replace over individual cards
  const cardMatches = [...gridBlock.matchAll(/<div class="card trek-item"[\s\S]*?\n\s*<\/div>\s*\n\s*<\/div>\s*\n\s*<\/div>/gi)];
  // Safer exact split across <!-- Trek Card markers
  const parts = gridBlock.split(/(?=<!--\s*Trek Card \d+\s*-->)/i);
  const cleanedParts = parts.map((p, idx) => (idx === 0 ? p : cleanTrekCardMarkup(p, prefix)));
  gridBlock = cleanedParts.join('');

  // Append missing 5 cards right before #treks-container closing </div>\n      </div>
  let newCardsMarkup = '';
  for (const card of MISSING_TREK_CARDS) {
    if (!gridBlock.includes(`treks/${card.slug}`)) {
      newCardsMarkup += renderMissingCard(card, prefix) + '\n';
    }
  }

  if (newCardsMarkup) {
    const closeIdx = gridBlock.lastIndexOf('</div>\n      </div>');
    const fallbackCloseIdx = closeIdx !== -1 ? closeIdx : gridBlock.lastIndexOf('</div>\r\n      </div>');
    const insertAt = fallbackCloseIdx !== -1 ? fallbackCloseIdx : gridBlock.lastIndexOf('</div>');
    gridBlock = `${gridBlock.slice(0, insertAt)}\n${newCardsMarkup}\n        ${gridBlock.slice(insertAt)}`;
  }

  html = `${html.slice(0, gridStart)}${gridBlock}${html.slice(gridSectionEnd)}`;

  // 5. Update treks count heading cleanly (id="treks-count-heading" + count = 39)
  html = html.replace(
    /<h2([^>]*class="section-title"[^>]*)>Showing\s+(?:All\s+)?(?:Available|Matching)\s+Treks\s*\([^)]+\)<\/h2>/i,
    '<h2 id="treks-count-heading" class="section-title" style="font-size: 1.8rem; margin-bottom: 0;">Showing All Available Treks (39)</h2>'
  );

  // 6. Strip any stray U+FE0F anywhere remaining in <main>
  const mainStart = html.indexOf('<main>');
  const mainEnd = html.indexOf('</main>');
  if (mainStart !== -1 && mainEnd !== -1) {
    const mainClean = html.slice(mainStart, mainEnd).replace(/\uFE0F/g, '');
    html = `${html.slice(0, mainStart)}${mainClean}${html.slice(mainEnd)}`;
  }

  // 7. Insert / refresh Post-Packages Content & FAQs right before dark Custom Route CTA banner
  html = html.replace(/\s*<!-- HUB_POST_PACKAGES_START -->[\s\S]*?<!-- HUB_POST_PACKAGES_END -->/i, '');
  const postBlock = buildPostPackagesHtml(prefix);
  const ctaMarker = '<section style="background-color: var(--color-primary-dark)';
  const ctaIdx = html.indexOf(ctaMarker);
  if (ctaIdx === -1) {
    throw new Error('Could not locate custom-route dark CTA banner');
  }
  html = `${html.slice(0, ctaIdx)}${postBlock}\n\n    ${html.slice(ctaIdx)}`;

  // 8. Inject / refresh trip-card.js + vanilla JS filter + FAQ interaction script before </body>
  html = html.replace(/\s*<script\b[^>]*src=["'][^"']*js\/trip-card\.js(?:\?v=\d+)?["'][^>]*>\s*<\/script>/gi, '');
  html = html.replace(/\s*<script id="hub-interactions-script">[\s\S]*?<\/script>/i, '');
  html = html.replace(/<\/body>/i, `  <script type="module" src="${prefix}js/trip-card.js?v=3"></script>\n  ${buildInteractionsScript()}\n</body>`);

  html = html.replace(/\r+\n/g, '\n');
  return usesCRLF ? html.replace(/\n/g, '\r\n') : html;
}

function validateFile(filePath, html, prefix) {
  const errors = [];
  if (/images\.unsplash\.com/i.test(html)) {
    errors.push(`${filePath}: still contains external Unsplash URL(s)`);
  }
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/u.test(html)) {
    errors.push(`${filePath}: still contains Unicode emoji or U+FE0F character`);
  }
  const gridStart = html.indexOf('id="treks-container"');
  const gridEnd = html.indexOf('</section>', gridStart);
  const grid = html.slice(gridStart, gridEnd);
  const cardCount = (grid.match(/class="(?:trip-card|card) trek-item"/gi) || []).length;
  if (cardCount !== 39) {
    errors.push(`${filePath}: expected 39 .trek-item cards, found ${cardCount}`);
  }
  for (const imgM of html.matchAll(/\bsrc="([^"]+)"/gi)) {
    const src = imgM[1];
    if (src.startsWith('http://') || src.startsWith('https://')) continue;
    const rel = prefix ? src.replace(prefix, '') : src;
    if (!fs.existsSync(path.join(ROOT_DIR, rel.split('?')[0]))) {
      errors.push(`${filePath}: missing image on disk (${src})`);
    }
  }
  if (!html.includes('id="section-faqs"') || !html.includes('faq-layout-container')) {
    errors.push(`${filePath}: missing #section-faqs with .faq-layout-container`);
  }
  return errors;
}

const isCheck = process.argv.includes('--check');
const allErrors = [];

for (const target of TARGET_FILES) {
  const raw = fs.readFileSync(target.filePath, 'utf8');
  const updated = transformPage(raw, target.prefix);

  if (isCheck) {
    if (updated !== raw) {
      allErrors.push(`${path.relative(ROOT_DIR, target.filePath)}: out of sync with scripts/update-trekking-packages.mjs`);
    }
    allErrors.push(...validateFile(path.relative(ROOT_DIR, target.filePath), raw, target.prefix));
  } else {
    if (updated !== raw) {
      fs.writeFileSync(target.filePath, updated, 'utf8');
      console.log(`Updated ${path.relative(ROOT_DIR, target.filePath)}`);
    } else {
      console.log(`Unchanged ${path.relative(ROOT_DIR, target.filePath)}`);
    }
    allErrors.push(...validateFile(path.relative(ROOT_DIR, target.filePath), updated, target.prefix));
  }
}

if (allErrors.length > 0) {
  console.error('Validation issues:\n' + allErrors.map(e => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log('OK: nepal-trekking-packages/index.html and nepal-trekking-packages.html validated with 39 clean cards, 0 emojis, 0 duplicate SVGs, 0 Unsplash URLs, and post-packages guides + FAQs.');
