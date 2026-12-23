/*
 * The guides of both languages behind one door, the ways on from each, and
 * their questions as structured data.
 */
import type { GuideId, GuideTextId, Lang, PageId } from '../site.ts';
import { GUIDES_EN } from './guides.en.ts';
import { GUIDES_PL } from './guides.pl.ts';
import type { Article } from './types.ts';

export const guide = (lang: Lang, id: GuideTextId): Article =>
  (lang === 'pl' ? GUIDES_PL : GUIDES_EN)[id];

export const GUIDE_LINKS: Record<GuideId, Exclude<PageId, 'home'>[]> = {
  'socket-wiring': ['sockets-per-circuit', 'rcd-wiring', 'accessories', 'meter'],
  'two-way-switch-diagram': ['socket-wiring', 'accessories', 'symbols', 'faults'],
  'rcd-wiring': ['consumer-unit-diagram', 'protection', 'meter', 'measurements'],
  'consumer-unit-diagram': ['rcd-wiring', 'surge-protection', 'project', 'consumer-unit'],
  'sockets-per-circuit': ['cable-size-calculator', 'socket-wiring', 'project', 'rooms'],
  'cable-size-calculator': [
    'sockets-per-circuit',
    'conductors',
    'calculators',
    'underground-cables',
  ],
};

/* The questions under a text, the way search engines read them. */
export const faqOf = (article: Article): Record<string, unknown>[] =>
  article.blocks.flatMap((block) =>
    'faq' in block
      ? [
          {
            '@type': 'FAQPage',
            mainEntity: block.faq.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]
      : [],
  );
