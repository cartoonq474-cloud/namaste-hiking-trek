import type { NewsPageSectionKind } from '../../lib/newsPagePresets';
import { NewsDispatchesGridSectionEditor } from './NewsDispatchesGridSectionEditor';
import { NewsFeaturedStorySectionEditor } from './NewsFeaturedStorySectionEditor';
import {
  NewsHeroSectionEditor,
  type NewsSectionEditorBaseProps,
} from './NewsHeroSectionEditor';
import { NewsNewsletterCtaSectionEditor } from './NewsNewsletterCtaSectionEditor';

export interface NewsPageSectionDispatcherProps extends NewsSectionEditorBaseProps {
  kind: NewsPageSectionKind;
}

export function NewsPageSectionDispatcher({
  kind,
  ...props
}: NewsPageSectionDispatcherProps) {
  switch (kind) {
    case 'news_hero_showcase':
      return <NewsHeroSectionEditor {...props} />;
    case 'news_featured_story':
      return <NewsFeaturedStorySectionEditor {...props} />;
    case 'news_dispatches_grid':
      return <NewsDispatchesGridSectionEditor {...props} />;
    case 'news_newsletter_cta':
      return <NewsNewsletterCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
