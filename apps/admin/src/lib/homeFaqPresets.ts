export interface HomeFaqItem {
  id: string;
  question: string;
  answer: string;
  defaultOpen: boolean;
}

export interface HomeFaqCategory {
  key: string;
  label: string;
  items: HomeFaqItem[];
}

export interface HomeFaqData {
  layoutStyle: 'home_faq_showcase';
  headingLead: string;
  headingHighlight: string;
  headingSuffix: string;
  showIconBubble: boolean;
  singleOpenPerCategory: boolean;
  categories: HomeFaqCategory[];
}

export const DEFAULT_HOME_FAQ_HEADING_LEAD = 'Frequently Asked Questions About';
export const DEFAULT_HOME_FAQ_HEADING_HIGHLIGHT = 'Trekking in Nepal';
export const DEFAULT_HOME_FAQ_HEADING_SUFFIX = '';
export const DEFAULT_HOME_FAQ_HEADING =
  'Frequently Asked Questions About Trekking in Nepal';
export const DEFAULT_HOME_FAQ_SUBHEADING =
  "Still have something on your mind? Let's put that to rest!";

export const DEFAULT_HOME_FAQ_DATA: HomeFaqData = {
  layoutStyle: 'home_faq_showcase',
  headingLead: DEFAULT_HOME_FAQ_HEADING_LEAD,
  headingHighlight: DEFAULT_HOME_FAQ_HEADING_HIGHLIGHT,
  headingSuffix: DEFAULT_HOME_FAQ_HEADING_SUFFIX,
  showIconBubble: true,
  singleOpenPerCategory: true,
  categories: [
    {
      key: 'safety',
      label: 'Safety & Permits',
      items: [
        {
          id: 'safety-1',
          question:
            'What are the Legal & Permit Considerations for Trekking in Nepal?',
          answer:
            "All international trekkers in Nepal require official TIMS (Trekker's Information Management System) registration and specific National Park or Conservation Area permits (e.g. Sagarmatha or Annapurna Conservation permits). Restricted regions such as Manaslu and Upper Mustang require special government permits and a mandatory licensed local guide. Namaste Hiking Trek arranges all legal paperwork and permits seamlessly for you before your arrival.",
          defaultOpen: false,
        },
        {
          id: 'safety-2',
          question:
            'How to Ensure Maximum Safety During High-Altitude Treks?',
          answer:
            'Safety is built directly into our day-by-day itineraries with mandatory acclimatization rest days. Our Sherpa guides carry pulse oximeters to measure blood oxygen levels twice daily, portable first-aid kits, and satellite communication devices. Additionally, we coordinate 24/7 emergency helicopter rescue standby for immediate evacuation if medically necessary.',
          defaultOpen: false,
        },
        {
          id: 'safety-3',
          question:
            'What are the Benefits of Booking with a Licensed Local Operator?',
          answer:
            'Booking directly with a Kathmandu-based licensed local operator ensures direct fair wages for your Sherpa guides and porters, transparent local pricing without middleman commissions, 24/7 real-time ground support during flight delays (such as Lukla weather disruptions), and authentic deep cultural immersion in Sherpa and Tamang villages.',
          defaultOpen: true,
        },
        {
          id: 'safety-4',
          question: 'What Travel & Medical Insurance Coverage Do I Need?',
          answer:
            'Your trekking travel insurance policy must explicitly cover high-altitude mountain trekking up to 5,500 meters (18,000 ft) and emergency helicopter evacuation. We recommend providers like World Nomads, Global Rescue, or Allianz.',
          defaultOpen: false,
        },
      ],
    },
    {
      key: 'choosing',
      label: 'Choosing a Trek',
      items: [
        {
          id: 'choosing-1',
          question: 'When is the Best Season for Trekking in Nepal?',
          answer:
            'Autumn (September to November) offers crisp crystal-clear mountain views and pleasant temperatures, making it peak season. Spring (March to May) features blooming rhododendron forests, warmer weather, and optimal climbing conditions.',
          defaultOpen: false,
        },
        {
          id: 'choosing-2',
          question:
            'How Fit Do I Need to Be for Everest Base Camp or Annapurna?',
          answer:
            'You do not need to be an elite athlete, but moderate cardiovascular fitness is essential for routes like Everest Base Camp or the Annapurna region. We recommend 2-3 months of pre-trip conditioning including stair climbing, cardio exercises, and weekend day hikes carrying a 5kg pack.',
          defaultOpen: false,
        },
      ],
    },
    {
      key: 'altitude',
      label: 'Altitude & AMS',
      items: [
        {
          id: 'altitude-1',
          question:
            'What is Acute Mountain Sickness (AMS) and How is it Prevented?',
          answer:
            'AMS is caused by reduced atmospheric oxygen at high elevations above 2,500m. Prevention involves slow gradual ascent, drinking 3-4 liters of water daily, avoiding alcohol, taking acclimatization days, and carrying Diamox (acetazolamide) after consulting your physician.',
          defaultOpen: false,
        },
      ],
    },
    {
      key: 'custom',
      label: 'Tailor-Made Trips',
      items: [
        {
          id: 'custom-1',
          question: 'Can I Customize My Departure Dates and Itinerary?',
          answer:
            "Absolutely! Private tailor-made trips offer 100% flexibility. You choose your arrival date in Kathmandu, adjust daily walking hours, select luxury lodge upgrades, or add helicopter return options. Click 'Begin Your Journey' to request your custom quote.",
          defaultOpen: false,
        },
      ],
    },
  ],
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

export function slugifyFaqCategoryKey(raw: string, fallback = 'category'): string {
  const cleaned = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || fallback;
}

export function composeHomeFaqHeading(
  lead: string,
  highlight: string,
  suffix = ''
): string {
  return [lead.trim(), highlight.trim(), suffix.trim()].filter(Boolean).join(' ');
}

export function cloneDefaultHomeFaqData(): HomeFaqData {
  return {
    ...DEFAULT_HOME_FAQ_DATA,
    categories: DEFAULT_HOME_FAQ_DATA.categories.map((cat) => ({
      ...cat,
      items: cat.items.map((item) => ({ ...item })),
    })),
  };
}

export function createBlankHomeFaqItem(catKey: string, indexOneBased: number): HomeFaqItem {
  return {
    id: `${slugifyFaqCategoryKey(catKey, 'faq')}-${Date.now()}-${indexOneBased}`,
    question: '',
    answer: '',
    defaultOpen: false,
  };
}

export function createBlankHomeFaqCategory(indexOneBased: number): HomeFaqCategory {
  const key = `category-${indexOneBased}`;
  return {
    key,
    label: `New Category ${indexOneBased}`,
    items: [createBlankHomeFaqItem(key, 1)],
  };
}

function inferCategoryForFlatFaq(question: string, answer: string): string {
  const hay = `${question} ${answer}`.toLowerCase();
  if (/ams|acute mountain|altitude sickness|acclimatiz|oxygen|diamox/.test(hay)) {
    return 'altitude';
  }
  if (/custom|tailor|private|departure date|flexible|helicopter return/.test(hay)) {
    return 'custom';
  }
  if (/season|fit|fitness|autumn|spring|best time|choose|which trek/.test(hay)) {
    return 'choosing';
  }
  return 'safety';
}

function splitHeadingFallback(heading?: string | null): {
  lead: string;
  highlight: string;
  suffix: string;
} {
  const trimmed = (heading || '').trim();
  if (!trimmed) {
    return {
      lead: DEFAULT_HOME_FAQ_HEADING_LEAD,
      highlight: DEFAULT_HOME_FAQ_HEADING_HIGHLIGHT,
      suffix: DEFAULT_HOME_FAQ_HEADING_SUFFIX,
    };
  }
  const match = trimmed.match(/^(.*?)\s*(Trekking in Nepal)\s*(.*)$/i);
  if (match) {
    return {
      lead: match[1].trim(),
      highlight: match[2].trim(),
      suffix: match[3].trim(),
    };
  }
  return {
    lead: trimmed,
    highlight: '',
    suffix: '',
  };
}

export function normalizeHomeFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeFaqData {
  const src = asObj(contentJson);
  const split = splitHeadingFallback(heading);

  const hasExplicitLead = typeof src.headingLead === 'string';
  const hasExplicitHighlight = typeof src.headingHighlight === 'string';
  const hasExplicitSuffix = typeof src.headingSuffix === 'string';

  const headingLead = hasExplicitLead ? asStr(src.headingLead) : split.lead;
  const headingHighlight = hasExplicitHighlight
    ? asStr(src.headingHighlight)
    : split.highlight;
  const headingSuffix = hasExplicitSuffix ? asStr(src.headingSuffix) : split.suffix;

  const showIconBubble =
    typeof src.showIconBubble === 'boolean' ? src.showIconBubble : true;
  const singleOpenPerCategory =
    typeof src.singleOpenPerCategory === 'boolean'
      ? src.singleOpenPerCategory
      : true;

  // 1. Prefer structured categories array if present
  if (Array.isArray(src.categories) && src.categories.length > 0) {
    const usedKeys = new Set<string>();
    const categories: HomeFaqCategory[] = src.categories.map((rawCat, cIdx) => {
      const c = asObj(rawCat);
      const baseKey = slugifyFaqCategoryKey(
        asStr(c.key || c.id || c.label),
        `category-${cIdx + 1}`
      );
      let key = baseKey;
      let suffixNum = 2;
      while (usedKeys.has(key)) {
        key = `${baseKey}-${suffixNum}`;
        suffixNum += 1;
      }
      usedKeys.add(key);

      const label = asStr(c.label || c.title || c.name).trim() || `Category ${cIdx + 1}`;
      const rawItems = Array.isArray(c.items) ? c.items : [];
      const items: HomeFaqItem[] = rawItems.map((rawItem, iIdx) => {
        const it = asObj(rawItem);
        return {
          id: asStr(it.id).trim() || `${key}-${iIdx + 1}`,
          question: asStr(it.question),
          answer: asStr(it.answer),
          defaultOpen: Boolean(it.defaultOpen ?? it.active),
        };
      });

      return { key, label, items };
    });

    return {
      layoutStyle: 'home_faq_showcase',
      headingLead,
      headingHighlight,
      headingSuffix,
      showIconBubble,
      singleOpenPerCategory,
      categories,
    };
  }

  // 2. Migrate legacy flat `items` array into the 4 homepage categories
  const rawFlat = Array.isArray(src.items) ? src.items : [];
  const validFlat = rawFlat
    .map((raw) => asObj(raw))
    .filter((it) => asStr(it.question).trim() || asStr(it.answer).trim());

  if (validFlat.length > 0) {
    const baseBuckets: HomeFaqCategory[] = DEFAULT_HOME_FAQ_DATA.categories.map((cat) => ({
      key: cat.key,
      label: cat.label,
      items: [],
    }));
    const bucketByKey = new Map<string, HomeFaqCategory>(
      baseBuckets.map((b) => [b.key, b])
    );

    validFlat.forEach((it, idx) => {
      const q = asStr(it.question);
      const a = asStr(it.answer);
      const explicitCat = slugifyFaqCategoryKey(asStr(it.category), '');
      const targetKey = explicitCat || inferCategoryForFlatFaq(q, a);
      let bucket = bucketByKey.get(targetKey);
      if (!bucket) {
        bucket = {
          key: targetKey,
          label: targetKey
            .split('-')
            .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
            .join(' '),
          items: [],
        };
        bucketByKey.set(targetKey, bucket);
        baseBuckets.push(bucket);
      }
      bucket.items.push({
        id: asStr(it.id).trim() || `${bucket.key}-${idx + 1}`,
        question: q,
        answer: a,
        defaultOpen: Boolean(it.defaultOpen ?? it.active),
      });
    });

    // If none was marked defaultOpen, mirror index.html where the 3rd safety item (or 1st) is open
    const safetyBucket = bucketByKey.get('safety');
    if (safetyBucket && safetyBucket.items.length > 0 && !safetyBucket.items.some((i) => i.defaultOpen)) {
      const licensedIdx = safetyBucket.items.findIndex((i) =>
        /licensed local operator/i.test(i.question)
      );
      if (licensedIdx >= 0) {
        safetyBucket.items[licensedIdx].defaultOpen = true;
      }
    }

    return {
      layoutStyle: 'home_faq_showcase',
      headingLead,
      headingHighlight,
      headingSuffix,
      showIconBubble,
      singleOpenPerCategory,
      categories: baseBuckets,
    };
  }

  // 3. Fallback to exact homepage defaults
  return {
    ...cloneDefaultHomeFaqData(),
    headingLead,
    headingHighlight,
    headingSuffix,
    showIconBubble,
    singleOpenPerCategory,
  };
}

export function serializeHomeFaqContent(
  existingContentJson: Record<string, unknown> | null | undefined,
  data: HomeFaqData
): Record<string, unknown> {
  const flatItems = data.categories.flatMap((cat) =>
    cat.items
      .filter((it) => it.question.trim() || it.answer.trim())
      .map((it) => ({
        question: it.question,
        answer: it.answer,
        category: cat.key,
        defaultOpen: it.defaultOpen,
      }))
  );

  return {
    ...asObj(existingContentJson),
    layoutStyle: 'home_faq_showcase',
    headingLead: data.headingLead,
    headingHighlight: data.headingHighlight,
    headingSuffix: data.headingSuffix,
    showIconBubble: data.showIconBubble,
    singleOpenPerCategory: data.singleOpenPerCategory,
    categories: data.categories.map((cat) => ({
      key: cat.key,
      label: cat.label,
      items: cat.items.map((item) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        defaultOpen: item.defaultOpen,
      })),
    })),
    items: flatItems,
  };
}
