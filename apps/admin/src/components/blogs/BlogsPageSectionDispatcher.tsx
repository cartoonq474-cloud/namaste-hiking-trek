import type { BlogsPageSectionKind } from '../../lib/blogsPagePresets';
import { BlogsArticlesGridSectionEditor } from './BlogsArticlesGridSectionEditor';
import { BlogsFeaturedGuideSectionEditor } from './BlogsFeaturedGuideSectionEditor';
import {
  BlogsHeroSectionEditor,
  type BlogsSectionEditorBaseProps,
} from './BlogsHeroSectionEditor';
import { BlogsNewsletterCtaSectionEditor } from './BlogsNewsletterCtaSectionEditor';

export interface BlogsPageSectionDispatcherProps extends BlogsSectionEditorBaseProps {
  kind: BlogsPageSectionKind;
}

export function BlogsPageSectionDispatcher({
  kind,
  ...props
}: BlogsPageSectionDispatcherProps) {
  switch (kind) {
    case 'blogs_hero_showcase':
      return <BlogsHeroSectionEditor {...props} />;
    case 'blogs_featured_guide':
      return <BlogsFeaturedGuideSectionEditor {...props} />;
    case 'blogs_articles_grid':
      return <BlogsArticlesGridSectionEditor {...props} />;
    case 'blogs_newsletter_cta':
      return <BlogsNewsletterCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
