import { describe, expect, it } from 'vitest';
// @ts-expect-error — root scripts/*.mjs helper has no .d.ts declaration
import {
  CANONICAL_ORIGIN,
  REDIRECT_RULES,
  TREK_SLUG_MOVES,
  buildCanonicalTrekUrl,
  rewriteUrlsInJson,
  rewriteUrlsInString,
} from '../../../scripts/migrate-url-slugs.mjs';

describe('scripts/migrate-url-slugs.mjs URL rewriting helpers', () => {
  it('defines exact slug moves and redirect rules without chains', () => {
    expect(TREK_SLUG_MOVES).toEqual([
      {
        oldSlug: 'everest-base-camp-via-gokyo-lakes',
        newSlug: 'everest-base-camp-via-gokyo-lake-trek',
      },
      {
        oldSlug: 'gokyo-lakes-and-cho-la-pass',
        newSlug: 'ebc-via-gokyo-lake-and-cho-la-pass-trek',
      },
    ]);
    expect(REDIRECT_RULES).toHaveLength(4);
    for (const rule of REDIRECT_RULES) {
      expect(rule.destinationPath).not.toMatch(/everest-base-camp-via-gokyo-lakes|gokyo-lakes-and-cho-la-pass/);
      expect(rule.destinationPath.startsWith('/treks/')).toBe(true);
    }
  });

  it('builds canonical trek URLs with www and no trailing slash', () => {
    expect(CANONICAL_ORIGIN).toBe('https://www.namastehikingtrek.com');
    expect(buildCanonicalTrekUrl('everest-base-camp-via-gokyo-lake-trek')).toBe(
      'https://www.namastehikingtrek.com/treks/everest-base-camp-via-gokyo-lake-trek'
    );
    expect(buildCanonicalTrekUrl('/ebc-via-gokyo-lake-and-cho-la-pass-trek/')).toBe(
      'https://www.namastehikingtrek.com/treks/ebc-via-gokyo-lake-and-cho-la-pass-trek'
    );
  });

  it('rewrites exact slugs, relative links, legacy /trek/ links, .html suffixes, and absolute URLs', () => {
    expect(rewriteUrlsInString('everest-base-camp-via-gokyo-lakes')).toEqual({
      value: 'everest-base-camp-via-gokyo-lake-trek',
      changed: true,
    });
    expect(rewriteUrlsInString('gokyo-lakes-and-cho-la-pass')).toEqual({
      value: 'ebc-via-gokyo-lake-and-cho-la-pass-trek',
      changed: true,
    });
    expect(rewriteUrlsInString('treks/everest-base-camp-via-gokyo-lakes')).toEqual({
      value: 'treks/everest-base-camp-via-gokyo-lake-trek',
      changed: true,
    });
    expect(rewriteUrlsInString('../treks/gokyo-lakes-and-cho-la-pass')).toEqual({
      value: '../treks/ebc-via-gokyo-lake-and-cho-la-pass-trek',
      changed: true,
    });
    expect(rewriteUrlsInString('/trek/everest-base-camp-via-gokyo-lakes.html')).toEqual({
      value: '/treks/everest-base-camp-via-gokyo-lake-trek',
      changed: true,
    });
    expect(
      rewriteUrlsInString('https://namastehikingtrek.com/treks/everest-base-camp-via-gokyo-lakes/#trip')
    ).toEqual({
      value: 'https://namastehikingtrek.com/treks/everest-base-camp-via-gokyo-lake-trek/#trip',
      changed: true,
    });
    expect(
      rewriteUrlsInString('https://www.namastehikingtrek.com/treks/gokyo-lakes-and-cho-la-pass?ref=card#faq')
    ).toEqual({
      value: 'https://www.namastehikingtrek.com/treks/ebc-via-gokyo-lake-and-cho-la-pass-trek?ref=card#faq',
      changed: true,
    });
  });

  it('strictly preserves map PNG filenames, unrelated treks, chart keys, and /team URLs', () => {
    const unchangedInputs = [
      '../images/maps/everest-base-camp-via-gokyo-lakes-map.png',
      '../images/maps/everest-base-camp-via-gokyo-lakes-map.png?v=1',
      '<a href="../images/maps/gokyo-lakes-and-cho-la-pass-map.png" download="gokyo-lakes-and-cho-la-pass-map.png">Map</a>',
      'treks/gokyo-lakes-trek',
      'treks/everest-base-camp-with-cho-la-pass-trek',
      'ebc_gokyo',
      'gokyo_chola',
      '/team',
      'team/lal-gurung',
    ];

    for (const input of unchangedInputs) {
      expect(rewriteUrlsInString(input), `Should not mutate: ${input}`).toEqual({
        value: input,
        changed: false,
      });
    }
  });

  it('recursively rewrites realistic CMS JSON payloads without touching map paths', () => {
    const payload = {
      trekCards: [
        {
          slug: 'everest-base-camp-via-gokyo-lakes',
          url: 'treks/everest-base-camp-via-gokyo-lakes',
          mapImageSrc: '../images/maps/everest-base-camp-via-gokyo-lakes-map.png',
          trekKey: 'ebc_gokyo',
        },
        {
          slug: 'gokyo-lakes-and-cho-la-pass',
          url: 'treks/gokyo-lakes-and-cho-la-pass',
          mapImageSrc: '../images/maps/gokyo-lakes-and-cho-la-pass-map.png',
          trekKey: 'gokyo_chola',
        },
        {
          slug: 'gokyo-lakes-trek',
          url: 'treks/gokyo-lakes-trek',
        },
      ],
      reviews: [
        {
          trekUrl: 'treks/everest-base-camp-via-gokyo-lakes',
          guideUrl: 'team/surya-bahadur-kumal',
        },
      ],
      structuredDataJson: {
        '@id': 'https://www.namastehikingtrek.com/treks/gokyo-lakes-and-cho-la-pass#breadcrumb',
        itemListElement: [
          { item: 'https://www.namastehikingtrek.com/treks/everest-base-camp-via-gokyo-lakes' },
        ],
      },
      footerLinks: ['/team', '/treks/everest-base-camp-with-cho-la-pass-trek'],
    };

    const first = rewriteUrlsInJson(payload);
    expect(first.changed).toBe(true);
    expect(first.value).toEqual({
      trekCards: [
        {
          slug: 'everest-base-camp-via-gokyo-lake-trek',
          url: 'treks/everest-base-camp-via-gokyo-lake-trek',
          mapImageSrc: '../images/maps/everest-base-camp-via-gokyo-lakes-map.png',
          trekKey: 'ebc_gokyo',
        },
        {
          slug: 'ebc-via-gokyo-lake-and-cho-la-pass-trek',
          url: 'treks/ebc-via-gokyo-lake-and-cho-la-pass-trek',
          mapImageSrc: '../images/maps/gokyo-lakes-and-cho-la-pass-map.png',
          trekKey: 'gokyo_chola',
        },
        {
          slug: 'gokyo-lakes-trek',
          url: 'treks/gokyo-lakes-trek',
        },
      ],
      reviews: [
        {
          trekUrl: 'treks/everest-base-camp-via-gokyo-lake-trek',
          guideUrl: 'team/surya-bahadur-kumal',
        },
      ],
      structuredDataJson: {
        '@id': 'https://www.namastehikingtrek.com/treks/ebc-via-gokyo-lake-and-cho-la-pass-trek#breadcrumb',
        itemListElement: [
          { item: 'https://www.namastehikingtrek.com/treks/everest-base-camp-via-gokyo-lake-trek' },
        ],
      },
      footerLinks: ['/team', '/treks/everest-base-camp-with-cho-la-pass-trek'],
    });

    // Idempotency check
    const second = rewriteUrlsInJson(first.value);
    expect(second.changed).toBe(false);
    expect(second.value).toEqual(first.value);
  });
});
