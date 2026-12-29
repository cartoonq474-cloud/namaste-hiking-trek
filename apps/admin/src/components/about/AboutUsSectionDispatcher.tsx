import type { AboutUsSectionKind } from '../../lib/aboutUsPresets';
import { AboutBookingConfidenceSectionEditor } from './AboutBookingConfidenceSectionEditor';
import { AboutContactKathmanduSectionEditor } from './AboutContactKathmanduSectionEditor';
import { AboutFaqSectionEditor } from './AboutFaqSectionEditor';
import { AboutHeroSectionEditor } from './AboutHeroSectionEditor';
import { AboutHowWeWorkSectionEditor } from './AboutHowWeWorkSectionEditor';
import { AboutOfficialRegistrationsSectionEditor } from './AboutOfficialRegistrationsSectionEditor';
import { AboutOurStorySectionEditor } from './AboutOurStorySectionEditor';
import { AboutOurTeamSectionEditor } from './AboutOurTeamSectionEditor';
import { AboutPricingBreakdownSectionEditor } from './AboutPricingBreakdownSectionEditor';
import { AboutQuickFactsSectionEditor } from './AboutQuickFactsSectionEditor';
import { AboutResponsibleTravelSectionEditor } from './AboutResponsibleTravelSectionEditor';
import { AboutReviewsSectionEditor } from './AboutReviewsSectionEditor';
import { AboutRoutesExplorerSectionEditor } from './AboutRoutesExplorerSectionEditor';
import { AboutSafetyWelfareSectionEditor } from './AboutSafetyWelfareSectionEditor';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { AboutWhyUsSectionEditor } from './AboutWhyUsSectionEditor';

export interface AboutUsSectionDispatcherProps extends AboutSectionEditorBaseProps {
  kind: AboutUsSectionKind;
}

export function AboutUsSectionDispatcher({ kind, ...props }: AboutUsSectionDispatcherProps) {
  switch (kind) {
    case 'about_hero_showcase':
      return <AboutHeroSectionEditor {...props} />;
    case 'about_quick_facts':
      return <AboutQuickFactsSectionEditor {...props} />;
    case 'about_why_us':
      return <AboutWhyUsSectionEditor {...props} />;
    case 'about_our_story':
      return <AboutOurStorySectionEditor {...props} />;
    case 'about_our_team':
      return <AboutOurTeamSectionEditor {...props} />;
    case 'about_routes_explorer':
      return <AboutRoutesExplorerSectionEditor {...props} />;
    case 'about_how_we_work':
      return <AboutHowWeWorkSectionEditor {...props} />;
    case 'about_safety_welfare':
      return <AboutSafetyWelfareSectionEditor {...props} />;
    case 'about_responsible_travel':
      return <AboutResponsibleTravelSectionEditor {...props} />;
    case 'about_pricing_breakdown':
      return <AboutPricingBreakdownSectionEditor {...props} />;
    case 'about_reviews_showcase':
      return <AboutReviewsSectionEditor {...props} />;
    case 'about_official_registrations':
      return <AboutOfficialRegistrationsSectionEditor {...props} />;
    case 'about_booking_confidence':
      return <AboutBookingConfidenceSectionEditor {...props} />;
    case 'about_faq_showcase':
      return <AboutFaqSectionEditor {...props} />;
    case 'about_contact_kathmandu':
      return <AboutContactKathmanduSectionEditor {...props} />;
    default:
      return null;
  }
}
