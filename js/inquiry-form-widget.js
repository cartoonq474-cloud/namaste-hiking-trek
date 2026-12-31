/**
 * Namaste Hiking Trek — Shared Inquiry Form Widget
 * Single source of truth for the "Plan Your Himalayan Adventure" form markup,
 * styles, colored country-flag pickers, searchable trek/tour selector,
 * typable calendar date picker, and traveler/duration/budget selectors.
 */

export const DIAL_CODES = [
  { iso: 'NP', name: 'Nepal', code: '+977' },
  { iso: 'US', name: 'United States', code: '+1' },
  { iso: 'GB', name: 'United Kingdom', code: '+44' },
  { iso: 'AU', name: 'Australia', code: '+61' },
  { iso: 'CA', name: 'Canada', code: '+1' },
  { iso: 'DE', name: 'Germany', code: '+49' },
  { iso: 'FR', name: 'France', code: '+33' },
  { iso: 'IN', name: 'India', code: '+91' },
  { iso: 'AF', name: 'Afghanistan', code: '+93' },
  { iso: 'AL', name: 'Albania', code: '+355' },
  { iso: 'DZ', name: 'Algeria', code: '+213' },
  { iso: 'AD', name: 'Andorra', code: '+376' },
  { iso: 'AR', name: 'Argentina', code: '+54' },
  { iso: 'AM', name: 'Armenia', code: '+374' },
  { iso: 'AT', name: 'Austria', code: '+43' },
  { iso: 'AZ', name: 'Azerbaijan', code: '+994' },
  { iso: 'BH', name: 'Bahrain', code: '+973' },
  { iso: 'BD', name: 'Bangladesh', code: '+880' },
  { iso: 'BE', name: 'Belgium', code: '+32' },
  { iso: 'BT', name: 'Bhutan', code: '+975' },
  { iso: 'BO', name: 'Bolivia', code: '+591' },
  { iso: 'BA', name: 'Bosnia and Herzegovina', code: '+387' },
  { iso: 'BR', name: 'Brazil', code: '+55' },
  { iso: 'BN', name: 'Brunei', code: '+673' },
  { iso: 'BG', name: 'Bulgaria', code: '+359' },
  { iso: 'KH', name: 'Cambodia', code: '+855' },
  { iso: 'CL', name: 'Chile', code: '+56' },
  { iso: 'CN', name: 'China', code: '+86' },
  { iso: 'CO', name: 'Colombia', code: '+57' },
  { iso: 'CR', name: 'Costa Rica', code: '+506' },
  { iso: 'HR', name: 'Croatia', code: '+385' },
  { iso: 'CY', name: 'Cyprus', code: '+357' },
  { iso: 'CZ', name: 'Czech Republic', code: '+420' },
  { iso: 'DK', name: 'Denmark', code: '+45' },
  { iso: 'EC', name: 'Ecuador', code: '+593' },
  { iso: 'EG', name: 'Egypt', code: '+20' },
  { iso: 'EE', name: 'Estonia', code: '+372' },
  { iso: 'ET', name: 'Ethiopia', code: '+251' },
  { iso: 'FI', name: 'Finland', code: '+358' },
  { iso: 'GE', name: 'Georgia', code: '+995' },
  { iso: 'GR', name: 'Greece', code: '+30' },
  { iso: 'HK', name: 'Hong Kong', code: '+852' },
  { iso: 'HU', name: 'Hungary', code: '+36' },
  { iso: 'IS', name: 'Iceland', code: '+354' },
  { iso: 'ID', name: 'Indonesia', code: '+62' },
  { iso: 'IE', name: 'Ireland', code: '+353' },
  { iso: 'IL', name: 'Israel', code: '+972' },
  { iso: 'IT', name: 'Italy', code: '+39' },
  { iso: 'JP', name: 'Japan', code: '+81' },
  { iso: 'JO', name: 'Jordan', code: '+962' },
  { iso: 'KZ', name: 'Kazakhstan', code: '+7' },
  { iso: 'KE', name: 'Kenya', code: '+254' },
  { iso: 'KW', name: 'Kuwait', code: '+965' },
  { iso: 'KG', name: 'Kyrgyzstan', code: '+996' },
  { iso: 'LA', name: 'Laos', code: '+856' },
  { iso: 'LV', name: 'Latvia', code: '+371' },
  { iso: 'LB', name: 'Lebanon', code: '+961' },
  { iso: 'LT', name: 'Lithuania', code: '+370' },
  { iso: 'LU', name: 'Luxembourg', code: '+352' },
  { iso: 'MY', name: 'Malaysia', code: '+60' },
  { iso: 'MV', name: 'Maldives', code: '+960' },
  { iso: 'MT', name: 'Malta', code: '+356' },
  { iso: 'MX', name: 'Mexico', code: '+52' },
  { iso: 'MN', name: 'Mongolia', code: '+976' },
  { iso: 'MA', name: 'Morocco', code: '+212' },
  { iso: 'MM', name: 'Myanmar', code: '+95' },
  { iso: 'NL', name: 'Netherlands', code: '+31' },
  { iso: 'NZ', name: 'New Zealand', code: '+64' },
  { iso: 'NO', name: 'Norway', code: '+47' },
  { iso: 'OM', name: 'Oman', code: '+968' },
  { iso: 'PK', name: 'Pakistan', code: '+92' },
  { iso: 'PA', name: 'Panama', code: '+507' },
  { iso: 'PE', name: 'Peru', code: '+51' },
  { iso: 'PH', name: 'Philippines', code: '+63' },
  { iso: 'PL', name: 'Poland', code: '+48' },
  { iso: 'PT', name: 'Portugal', code: '+351' },
  { iso: 'QA', name: 'Qatar', code: '+974' },
  { iso: 'RO', name: 'Romania', code: '+40' },
  { iso: 'RU', name: 'Russia', code: '+7' },
  { iso: 'SA', name: 'Saudi Arabia', code: '+966' },
  { iso: 'RS', name: 'Serbia', code: '+381' },
  { iso: 'SG', name: 'Singapore', code: '+65' },
  { iso: 'SK', name: 'Slovakia', code: '+421' },
  { iso: 'SI', name: 'Slovenia', code: '+386' },
  { iso: 'ZA', name: 'South Africa', code: '+27' },
  { iso: 'KR', name: 'South Korea', code: '+82' },
  { iso: 'ES', name: 'Spain', code: '+34' },
  { iso: 'LK', name: 'Sri Lanka', code: '+94' },
  { iso: 'SE', name: 'Sweden', code: '+46' },
  { iso: 'CH', name: 'Switzerland', code: '+41' },
  { iso: 'TW', name: 'Taiwan', code: '+886' },
  { iso: 'TH', name: 'Thailand', code: '+66' },
  { iso: 'TR', name: 'Turkey', code: '+90' },
  { iso: 'UA', name: 'Ukraine', code: '+380' },
  { iso: 'AE', name: 'United Arab Emirates', code: '+971' },
  { iso: 'UY', name: 'Uruguay', code: '+598' },
  { iso: 'UZ', name: 'Uzbekistan', code: '+998' },
  { iso: 'VN', name: 'Vietnam', code: '+84' }
];

export const DESTINATIONS = [
  // Everest Region Treks
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp Trek', days: '14 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp Luxury Trek', days: '16 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp with Cho La Pass Trek', days: '19 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp via Gokyo Lakes Trek', days: '18 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Three High Passes Trek', days: '21 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Gokyo Lake Trek', days: '15 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Gokyo Lakes & Cho La Pass Trek', days: '19 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest View Trek', days: '7 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Pikey Peak Trek', days: '9 Days' },

  // Annapurna Region Treks
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Base Camp Trek', days: '12 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Base Camp Luxury Trek', days: '13 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Sanctuary Trek', days: '11 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Circuit Trek', days: '16 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Circuit Trek with Tilicho Lake', days: '15 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Poon Hill & ABC Trek', days: '14 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Ghorepani Poon Hill Trek', days: '5 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Mardi Himal Trek', days: '8 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Khopra Ridge Trek', days: '15 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Mohare Danda Trek', days: '6 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Panchase Trek', days: '5 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Nar Phu Valley Trek', days: '16 Days' },

  // Manaslu & Langtang Region Treks
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Manaslu Circuit Trek', days: '14 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Manaslu Tsum Valley Trek', days: '21 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Tsum Valley Trek', days: '18 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Langtang Valley Trek', days: '11 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Langtang Gosaikunda Trek', days: '15 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Gosaikunda Lake Trek', days: '8 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Tamang Heritage Trail Trek', days: '11 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Helambu Trek', days: '9 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Ruby Valley Trek (Ganesh Himal)', days: '10 Days' },

  // Mustang, Dolpo & Remote Wilderness
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Upper Mustang Trek', days: '17 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Lower Mustang Trek', days: '14 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Kanchenjunga Base Camp Trek', days: '26 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Makalu Base Camp Trek', days: '18 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Dhaulagiri Circuit Trek', days: '20 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Rolwaling Valley Trek', days: '19 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Rara Lake Trek', days: '17 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Upper Dolpo & Shey Gompa Trek', days: '24 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Lower Dolpo Circuit Trek', days: '15 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Shey Phoksundo Lake Short Trek', days: '10 Days' },

  // Peak Climbing Expeditions
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Mera Peak Climbing', days: '18 Days' },
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Island Peak with Everest Base Camp', days: '19 Days' },
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Lobuche East Peak & EBC', days: '18 Days' },
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Yala Peak Climbing (Langtang)', days: '14 Days' },

  // Nepal Tour Packages
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Best of Nepal: Kathmandu, Pokhara & Chitwan Wildlife Tour', days: '8 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Kathmandu Valley UNESCO World Heritage Cultural Tour', days: '4 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Pokhara Lakes, Caves & Sarangkot Himalayan Sunrise Tour', days: '4 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Chitwan National Park Jungle Safari & Tharu Cultural Tour', days: '3 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Nagarkot Himalayan Sunrise & Bhaktapur Ancient City Tour', days: '3 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Lumbini Birthplace of Buddha Sacred Tour', days: '4 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Nepal Everest & Annapurna Luxury Helicopter Sightseeing Tour', days: '5 Days' },

  // Custom / Tailor-Made
  { group: 'Custom Trip', cat: 'all', name: 'Not sure yet — help me choose', days: 'Custom' }
];

const COUNTRY_ALPHA_LIST = DIAL_CODES.slice().sort((a, b) => a.name.localeCompare(b.name));
COUNTRY_ALPHA_LIST.push({ iso: 'OTHER', name: 'Other', code: '' });

export const INQUIRY_WIDGET_CSS = `
  .inquiry-fields-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 22px;
    margin-bottom: 16px;
  }

  .inquiry-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .inquiry-field-full {
    margin-bottom: 18px;
  }

  .inquiry-label {
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.9rem;
    font-weight: 700;
    color: #0F2942;
    line-height: 1.3;
  }

  .inquiry-control {
    width: 100%;
    height: 43px;
    min-height: 43px;
    padding: 9px 14px;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.93rem;
    line-height: 1.4;
    color: #0F2942;
    background-color: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    outline: none;
    box-sizing: border-box;
    transition: border-color 0.18s ease, box-shadow 0.18s ease;
  }

  .inquiry-control::placeholder {
    color: #7C8B9B;
    opacity: 1;
  }

  .inquiry-control:focus {
    border-color: #164070;
    box-shadow: 0 0 0 3px rgba(22, 64, 112, 0.11);
  }

  .inquiry-phone-wrap {
    position: relative;
    display: flex;
    align-items: stretch;
    width: 100%;
  }

  .inquiry-phone-wrap .inquiry-control {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }

  .inquiry-code-picker {
    position: relative;
    flex-shrink: 0;
  }

  .inquiry-code-trigger {
    width: 104px;
    height: 43px;
    padding: 0 9px 0 10px;
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.93rem;
    font-weight: 500;
    color: #0F2942;
    background-color: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-right: none;
    border-radius: 6px 0 0 6px;
    cursor: pointer;
    outline: none;
    transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
  }

  .inquiry-code-trigger-left {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .inquiry-code-trigger:hover {
    background-color: #F8FAFC;
  }

  .inquiry-code-trigger:focus,
  .inquiry-code-trigger[aria-expanded="true"] {
    border-color: #164070;
    box-shadow: 0 0 0 3px rgba(22, 64, 112, 0.11);
    z-index: 2;
  }

  .inquiry-code-chevron {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    color: #0F2942;
    transition: transform 0.16s ease;
  }

  .inquiry-code-trigger[aria-expanded="true"] .inquiry-code-chevron,
  .inquiry-country-trigger[aria-expanded="true"] .inquiry-country-chevron,
  .inquiry-dest-trigger[aria-expanded="true"] .inquiry-dest-chevron,
  .inquiry-opt-trigger[aria-expanded="true"] .inquiry-dest-chevron {
    transform: rotate(180deg);
  }

  .inquiry-code-menu,
  .inquiry-country-menu {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    width: 290px;
    max-width: calc(100vw - 48px);
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 8px;
    box-shadow: 0 16px 36px rgba(14, 41, 68, 0.16);
    z-index: 60;
    display: none;
    overflow: hidden;
  }

  .inquiry-country-menu {
    width: 100%;
    max-width: 100%;
  }

  .inquiry-code-menu.is-open,
  .inquiry-country-menu.is-open {
    display: block;
  }

  .inquiry-code-search-wrap {
    padding: 8px;
    border-bottom: 1px solid #E2E8F0;
    background: #F8FAFC;
  }

  .inquiry-code-search {
    width: 100%;
    height: 34px;
    padding: 0 10px;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.85rem;
    color: #0F2942;
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 5px;
    outline: none;
  }

  .inquiry-code-search:focus {
    border-color: #164070;
  }

  .inquiry-code-list {
    list-style: none;
    margin: 0;
    padding: 4px 0;
    max-height: 235px;
    overflow-y: auto;
  }

  .inquiry-code-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 8px 12px;
    border: none;
    background: transparent;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.88rem;
    color: #0F2942;
    text-align: left;
    cursor: pointer;
  }

  .inquiry-code-option:hover {
    background: #F1F5F9;
  }

  .inquiry-code-option.is-selected {
    background: #E8F2FA;
    color: #0F375D;
    font-weight: 600;
  }

  .inquiry-code-option-left {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .inquiry-flag-slot {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 15px;
    border-radius: 2px;
    overflow: hidden;
    flex-shrink: 0;
    background: #E2E8F0;
    box-shadow: 0 0 0 1px rgba(15, 41, 66, 0.12);
  }

  .inquiry-flag-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .inquiry-flag-fallback {
    display: none;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    color: #334155;
    font-size: 0.62rem;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  .inquiry-flag-slot.is-fallback .inquiry-flag-fallback {
    display: inline-flex;
  }

  .inquiry-flag-globe {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 15px;
    color: #475569;
    flex-shrink: 0;
  }

  .inquiry-code-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .inquiry-code-dial {
    color: #475569;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
  }

  .inquiry-code-empty {
    padding: 12px;
    text-align: center;
    font-size: 0.84rem;
    color: #64748B;
  }

  .inquiry-country-picker,
  .inquiry-dest-picker,
  .inquiry-date-picker,
  .inquiry-opt-picker {
    position: relative;
    width: 100%;
  }

  .inquiry-sr-input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    pointer-events: none;
  }

  .inquiry-country-trigger,
  .inquiry-dest-trigger,
  .inquiry-opt-trigger {
    width: 100%;
    height: 43px;
    padding: 0 13px 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.93rem;
    color: #0F2942;
    background-color: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    cursor: pointer;
    outline: none;
    text-align: left;
    transition: border-color 0.18s ease, box-shadow 0.18s ease;
  }

  .inquiry-country-trigger.is-placeholder,
  .inquiry-dest-trigger.is-placeholder,
  .inquiry-opt-trigger.is-placeholder {
    color: #5C6B7A;
  }

  .inquiry-country-trigger:focus,
  .inquiry-country-trigger[aria-expanded="true"],
  .inquiry-dest-trigger:focus,
  .inquiry-dest-trigger[aria-expanded="true"],
  .inquiry-opt-trigger:focus,
  .inquiry-opt-trigger[aria-expanded="true"] {
    border-color: #164070;
    box-shadow: 0 0 0 3px rgba(22, 64, 112, 0.11);
  }

  .inquiry-country-trigger-left {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .inquiry-country-chevron,
  .inquiry-dest-chevron {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    color: #0F2942;
    transition: transform 0.16s ease;
  }

  .inquiry-dest-trigger-left {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1;
  }

  .inquiry-dest-trigger-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .inquiry-dest-menu,
  .inquiry-opt-menu {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    width: 100%;
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 8px;
    box-shadow: 0 18px 40px rgba(14, 41, 68, 0.16);
    z-index: 65;
    display: none;
    overflow: hidden;
  }

  .inquiry-dest-menu.is-open,
  .inquiry-opt-menu.is-open {
    display: block;
  }

  .inquiry-dest-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 8px 10px;
    border-bottom: 1px solid #E2E8F0;
    background: #F8FAFC;
  }

  .inquiry-dest-tab {
    padding: 4px 10px;
    border: 1px solid #CBD5E1;
    border-radius: 9999px;
    background: #FFFFFF;
    color: #334155;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .inquiry-dest-tab:hover {
    border-color: #164070;
    color: #0F375D;
  }

  .inquiry-dest-tab.is-active {
    background: #0F375D;
    border-color: #0F375D;
    color: #FFFFFF;
  }

  .inquiry-dest-list {
    list-style: none;
    margin: 0;
    padding: 4px 0 6px;
    max-height: 270px;
    overflow-y: auto;
  }

  .inquiry-dest-group {
    padding: 8px 12px 4px;
    font-family: var(--font-heading, 'Outfit', sans-serif);
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #186766;
    background: #F8FBFD;
    border-top: 1px solid #EDF2F7;
  }

  .inquiry-dest-group:first-child {
    border-top: none;
  }

  .inquiry-dest-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 8px 12px;
    border: none;
    background: transparent;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.88rem;
    color: #0F2942;
    text-align: left;
    cursor: pointer;
  }

  .inquiry-dest-option:hover {
    background: #F1F5F9;
  }

  .inquiry-dest-option.is-selected {
    background: #E8F2FA;
    color: #0F375D;
    font-weight: 600;
  }

  .inquiry-dest-days {
    padding: 2px 7px;
    border-radius: 9999px;
    background: #E6F4F1;
    color: #155E5D;
    font-size: 0.71rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .inquiry-dest-option.is-selected .inquiry-dest-days {
    background: #0F375D;
    color: #FFFFFF;
  }

  .inquiry-opt-list {
    list-style: none;
    margin: 0;
    padding: 5px 0;
    max-height: 255px;
    overflow-y: auto;
  }

  .inquiry-opt-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 9px 13px;
    border: none;
    background: transparent;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.89rem;
    color: #0F2942;
    text-align: left;
    cursor: pointer;
  }

  .inquiry-opt-item:hover {
    background: #F1F5F9;
  }

  .inquiry-opt-item.is-selected {
    background: #E8F2FA;
    color: #0F375D;
    font-weight: 600;
  }

  .inquiry-opt-tag {
    font-size: 0.72rem;
    font-weight: 600;
    color: #64748B;
    background: #F1F5F9;
    padding: 2px 8px;
    border-radius: 9999px;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .inquiry-opt-item.is-selected .inquiry-opt-tag {
    background: #0F375D;
    color: #FFFFFF;
  }

  .inquiry-trav-stepper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    border-top: 1px solid #E2E8F0;
    background: #F8FAFC;
    font-size: 0.83rem;
    font-weight: 600;
    color: #334155;
  }

  .inquiry-trav-controls {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .inquiry-trav-btn {
    width: 28px;
    height: 28px;
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    background: #FFFFFF;
    color: #0F2942;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .inquiry-trav-btn:hover {
    background: #EAF4FC;
    border-color: #164070;
  }

  .inquiry-trav-num {
    min-width: 24px;
    text-align: center;
    font-weight: 700;
    color: #0F2942;
    font-variant-numeric: tabular-nums;
  }

  .inquiry-trav-apply {
    padding: 5px 10px;
    border: none;
    border-radius: 6px;
    background: #0F375D;
    color: #FFFFFF;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
  }

  .inquiry-trav-apply:hover {
    background: #0A2947;
  }

  .inquiry-date-trigger {
    width: 100%;
    height: 43px;
    padding: 0 38px 0 14px;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.93rem;
    color: #0F2942;
    background-color: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    outline: none;
    text-align: left;
    transition: border-color 0.18s ease, box-shadow 0.18s ease;
  }

  .inquiry-date-trigger::placeholder {
    color: #7C8B9B;
    opacity: 1;
  }

  .inquiry-date-trigger:focus,
  .inquiry-date-trigger[aria-expanded="true"] {
    border-color: #164070;
    box-shadow: 0 0 0 3px rgba(22, 64, 112, 0.11);
  }

  .inquiry-date-icon-btn {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: #1E293B;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.15s ease;
  }

  .inquiry-date-icon-btn:hover {
    background: #F1F5F9;
  }

  .inquiry-date-menu {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    width: 308px;
    max-width: calc(100vw - 40px);
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 10px;
    box-shadow: 0 18px 40px rgba(14, 41, 68, 0.16);
    padding: 14px;
    z-index: 65;
    display: none;
  }

  .inquiry-date-menu.is-open {
    display: block;
  }

  .inquiry-cal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-bottom: 12px;
  }

  .inquiry-cal-nav {
    width: 30px;
    height: 30px;
    border: 1px solid #E2E8F0;
    border-radius: 50%;
    background: #F8FAFC;
    color: #0F2942;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .inquiry-cal-nav:hover:not(:disabled) {
    background: #EAF4FC;
    border-color: #BFD7E6;
  }

  .inquiry-cal-nav:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .inquiry-cal-selects {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  select.inquiry-cal-select {
    height: 30px;
    padding: 4px 22px 4px 8px;
    font-family: var(--font-heading, 'Outfit', sans-serif);
    font-size: 0.86rem;
    font-weight: 700;
    line-height: 1.3;
    color: #0F2942;
    background-color: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 6px;
    outline: none;
    cursor: pointer;
    -webkit-appearance: none !important;
    -moz-appearance: none !important;
    appearance: none !important;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%230F2942' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 6px center;
    background-size: 11px;
  }

  select.inquiry-cal-select::-ms-expand {
    display: none;
  }

  select.inquiry-cal-select::picker-icon {
    display: none;
  }

  .inquiry-cal-weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-size: 0.74rem;
    font-weight: 700;
    color: #186766;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin-bottom: 6px;
  }

  .inquiry-cal-days {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 3px;
  }

  .inquiry-cal-day {
    height: 34px;
    border: none;
    border-radius: 7px;
    background: transparent;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.85rem;
    font-weight: 500;
    color: #0F2942;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.14s ease, color 0.14s ease;
  }

  .inquiry-cal-day:hover:not(:disabled):not(.is-selected) {
    background: #E8F2FA;
    color: #0F375D;
  }

  .inquiry-cal-day.is-today:not(.is-selected) {
    box-shadow: inset 0 0 0 1.5px #186766;
    font-weight: 700;
    color: #186766;
  }

  .inquiry-cal-day.is-selected {
    background: #0F375D;
    color: #FFFFFF;
    font-weight: 700;
  }

  .inquiry-cal-day:disabled {
    color: #CBD5E1;
    cursor: not-allowed;
  }

  .inquiry-cal-day.is-empty {
    pointer-events: none;
  }

  .inquiry-cal-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #E2E8F0;
  }

  .inquiry-cal-action {
    border: none;
    background: transparent;
    padding: 4px 8px;
    border-radius: 5px;
    font-family: var(--font-body, 'Inter', sans-serif);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .inquiry-cal-action.is-clear {
    color: #64748B;
  }

  .inquiry-cal-action.is-clear:hover {
    background: #F1F5F9;
    color: #0F2942;
  }

  .inquiry-cal-action.is-today {
    color: #186766;
  }

  .inquiry-cal-action.is-today:hover {
    background: #E6F4F1;
  }

  .inquiry-textarea {
    height: auto;
    min-height: 88px;
    padding: 11px 14px;
    resize: vertical;
    line-height: 1.5;
  }

  .inquiry-submit-btn {
    width: 100%;
    height: 48px;
    border: none;
    border-radius: 6px;
    background: #0F375D;
    color: #FFFFFF;
    font-family: var(--font-heading, 'Outfit', sans-serif);
    font-size: 0.98rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    transition: background-color 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
  }

  .inquiry-submit-btn:hover {
    background: #0A2947;
    box-shadow: 0 8px 20px rgba(15, 55, 93, 0.22);
  }

  .inquiry-submit-btn:active {
    transform: translateY(1px);
  }

  .inquiry-submit-btn:disabled {
    opacity: 0.72;
    cursor: wait;
  }

  .inquiry-privacy-note {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin: 13px 0 0;
    font-size: 0.83rem;
    color: #2A3F54;
  }

  .inquiry-privacy-note svg {
    flex-shrink: 0;
    color: #0F2942;
  }

  /* Modal wrapper enhancements when rendered inside #inquiry-modal */
  .modal-card.nht-inquiry-modal-card {
    max-width: 780px;
    width: 94%;
    max-height: 92vh;
    padding: 28px 32px 24px;
    border-radius: 14px;
    overflow-y: auto;
  }

  .nht-modal-header {
    margin-bottom: 18px;
    padding-right: 34px;
  }

  .nht-modal-title {
    font-family: var(--font-heading, 'Outfit', sans-serif);
    font-size: clamp(1.35rem, 2.4vw, 1.65rem);
    font-weight: 800;
    color: #0E2944;
    line-height: 1.2;
    margin: 0 0 6px;
  }

  .nht-modal-subtitle {
    font-size: 0.93rem;
    color: #475569;
    margin: 0;
    line-height: 1.45;
  }

  @media (max-width: 640px) {
    .inquiry-fields-grid {
      grid-template-columns: 1fr;
      gap: 14px;
    }

    .modal-card.nht-inquiry-modal-card {
      padding: 22px 18px 20px;
      width: 95%;
    }
  }
`;

export function injectInquiryWidgetStyles() {
  if (document.getElementById('nht-inquiry-widget-styles')) return;
  const style = document.createElement('style');
  style.id = 'nht-inquiry-widget-styles';
  style.textContent = INQUIRY_WIDGET_CSS;
  document.head.appendChild(style);
}

/**
 * Generates the complete inner HTML of the Himalayan inquiry form.
 */
export function buildInquiryFormFieldsHTML(prefix) {
  const p = prefix;
  return `
    <div class="inquiry-fields-grid">
      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-name">Full Name</label>
        <input type="text" id="${p}-name" name="full_name" class="inquiry-control" autocomplete="name" data-field-label="Full Name" placeholder="Enter your full name" required>
      </div>

      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-email">Email Address</label>
        <input type="email" id="${p}-email" name="email" class="inquiry-control" autocomplete="email" data-field-label="Email Address" placeholder="Enter your email address" required>
      </div>

      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-phone">WhatsApp / Phone Number</label>
        <div class="inquiry-phone-wrap">
          <div class="inquiry-code-picker" id="${p}-code-picker">
            <input type="hidden" id="${p}-country-code" name="country_code" data-field-label="Country Code" value="+977">
            <button type="button" class="inquiry-code-trigger" id="${p}-code-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Select country calling code">
              <span class="inquiry-code-trigger-left">
                <span class="inquiry-flag-slot" id="${p}-code-flag">
                  <img class="inquiry-flag-img" src="https://flagcdn.com/w40/np.png" srcset="https://flagcdn.com/w80/np.png 2x" width="22" height="15" alt="" onerror="this.style.display='none';this.parentNode.classList.add('is-fallback');">
                  <span class="inquiry-flag-fallback">NP</span>
                </span>
                <span id="${p}-code-label">+977</span>
              </span>
              <svg class="inquiry-code-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <div class="inquiry-code-menu" id="${p}-code-menu" role="dialog" aria-label="Country calling codes">
              <div class="inquiry-code-search-wrap">
                <input type="search" id="${p}-code-search" class="inquiry-code-search" placeholder="Search country or code..." autocomplete="off" data-no-submit>
              </div>
              <ul class="inquiry-code-list" id="${p}-code-list" role="listbox" aria-label="Country calling code options"></ul>
            </div>
          </div>
          <input type="tel" id="${p}-phone" name="phone" class="inquiry-control" autocomplete="tel-national" data-field-label="WhatsApp / Phone Number" placeholder="Enter phone number" required>
        </div>
      </div>

      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-country-trigger">Country</label>
        <div class="inquiry-country-picker" id="${p}-country-picker">
          <input type="text" id="${p}-country" name="country" class="inquiry-sr-input" tabindex="-1" aria-hidden="true" data-field-label="Country" required>
          <button type="button" class="inquiry-country-trigger is-placeholder" id="${p}-country-trigger" aria-haspopup="listbox" aria-expanded="false">
            <span class="inquiry-country-trigger-left" id="${p}-country-display">
              <span>Select your country</span>
            </span>
            <svg class="inquiry-country-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div class="inquiry-country-menu" id="${p}-country-menu" role="dialog" aria-label="Countries">
            <div class="inquiry-code-search-wrap">
              <input type="search" id="${p}-country-search" class="inquiry-code-search" placeholder="Search country..." autocomplete="off" data-no-submit>
            </div>
            <ul class="inquiry-code-list" id="${p}-country-list" role="listbox" aria-label="Country options"></ul>
          </div>
        </div>
      </div>

      <div class="inquiry-field" style="grid-column: 1 / -1;">
        <label class="inquiry-label" for="${p}-dest-trigger">Destination / Trek</label>
        <div class="inquiry-dest-picker" id="${p}-dest-picker">
          <input type="text" id="${p}-destination" name="destination" class="inquiry-sr-input" tabindex="-1" aria-hidden="true" data-field-label="Destination / Trek" required>
          <button type="button" class="inquiry-dest-trigger is-placeholder" id="${p}-dest-trigger" aria-haspopup="listbox" aria-expanded="false">
            <span class="inquiry-dest-trigger-left" id="${p}-dest-display">
              <span class="inquiry-dest-trigger-text">Select your destination</span>
            </span>
            <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div class="inquiry-dest-menu" id="${p}-dest-menu" role="dialog" aria-label="Destinations, treks and tours">
            <div class="inquiry-code-search-wrap">
              <input type="search" id="${p}-dest-search" class="inquiry-code-search" placeholder="Search all treks, peak climbs &amp; tours..." autocomplete="off" data-no-submit>
            </div>
            <div class="inquiry-dest-tabs" role="tablist" aria-label="Package categories">
              <button type="button" class="inquiry-dest-tab is-active" data-dest-cat="all" role="tab" aria-selected="true">All</button>
              <button type="button" class="inquiry-dest-tab" data-dest-cat="trek" role="tab" aria-selected="false">Treks</button>
              <button type="button" class="inquiry-dest-tab" data-dest-cat="tour" role="tab" aria-selected="false">Tours</button>
              <button type="button" class="inquiry-dest-tab" data-dest-cat="peak" role="tab" aria-selected="false">Peak Climbing</button>
            </div>
            <ul class="inquiry-dest-list" id="${p}-dest-list" role="listbox" aria-label="Destination options"></ul>
          </div>
        </div>
      </div>

      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-date-trigger">Preferred Start Date</label>
        <div class="inquiry-date-picker" id="${p}-date-picker">
          <input type="hidden" id="${p}-start-date" name="preferred_start_date" data-field-label="Preferred Start Date" value="">
          <input type="text" id="${p}-date-trigger" class="inquiry-date-trigger" placeholder="Select date" autocomplete="off" aria-haspopup="dialog" aria-expanded="false" data-no-submit>
          <button type="button" id="${p}-date-icon-btn" class="inquiry-date-icon-btn" aria-label="Toggle date calendar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v13A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1zm12.5 7H4.5v10.5a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5V9zM8 12h3v3H8v-3z"/>
            </svg>
          </button>
          <div class="inquiry-date-menu" id="${p}-date-menu" role="dialog" aria-label="Choose preferred start date">
            <div class="inquiry-cal-header">
              <button type="button" class="inquiry-cal-nav" id="${p}-cal-prev" aria-label="Previous month">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <div class="inquiry-cal-selects">
                <select id="${p}-cal-month" class="inquiry-cal-select" aria-label="Select month" data-no-submit></select>
                <select id="${p}-cal-year" class="inquiry-cal-select" aria-label="Select year" data-no-submit></select>
              </div>
              <button type="button" class="inquiry-cal-nav" id="${p}-cal-next" aria-label="Next month">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
            <div class="inquiry-cal-weekdays" aria-hidden="true">
              <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
            </div>
            <div class="inquiry-cal-days" id="${p}-cal-days"></div>
            <div class="inquiry-cal-footer">
              <button type="button" class="inquiry-cal-action is-clear" id="${p}-cal-clear">Clear</button>
              <button type="button" class="inquiry-cal-action is-today" id="${p}-cal-today">Today</button>
            </div>
          </div>
        </div>
      </div>

      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-travelers-trigger">Number of Travelers</label>
        <div class="inquiry-opt-picker" id="${p}-travelers-picker">
          <input type="hidden" id="${p}-travelers" name="travelers" data-field-label="Number of Travelers" value="">
          <button type="button" class="inquiry-opt-trigger is-placeholder" id="${p}-travelers-trigger" aria-haspopup="listbox" aria-expanded="false">
            <span class="inquiry-dest-trigger-text" id="${p}-travelers-display">Select number</span>
            <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div class="inquiry-opt-menu" id="${p}-travelers-menu" role="dialog" aria-label="Number of travelers">
            <ul class="inquiry-opt-list" id="${p}-travelers-list" role="listbox" aria-label="Traveler count presets"></ul>
            <div class="inquiry-trav-stepper">
              <span>Exact size</span>
              <div class="inquiry-trav-controls">
                <button type="button" class="inquiry-trav-btn" id="${p}-trav-minus" aria-label="Decrease travelers">&minus;</button>
                <span class="inquiry-trav-num" id="${p}-trav-count">2</span>
                <button type="button" class="inquiry-trav-btn" id="${p}-trav-plus" aria-label="Increase travelers">+</button>
                <button type="button" class="inquiry-trav-apply" id="${p}-trav-apply">Set</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-duration-trigger">Trip Duration</label>
        <div class="inquiry-opt-picker" id="${p}-duration-picker">
          <input type="hidden" id="${p}-duration" name="trip_duration" data-field-label="Trip Duration" value="">
          <button type="button" class="inquiry-opt-trigger is-placeholder" id="${p}-duration-trigger" aria-haspopup="listbox" aria-expanded="false">
            <span class="inquiry-dest-trigger-text" id="${p}-duration-display">Select duration</span>
            <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div class="inquiry-opt-menu" id="${p}-duration-menu" role="dialog" aria-label="Trip duration">
            <ul class="inquiry-opt-list" id="${p}-duration-list" role="listbox" aria-label="Trip duration options"></ul>
          </div>
        </div>
      </div>

      <div class="inquiry-field">
        <label class="inquiry-label" for="${p}-budget-trigger">Budget per Person</label>
        <div class="inquiry-opt-picker" id="${p}-budget-picker">
          <input type="hidden" id="${p}-budget" name="budget_per_person" data-field-label="Budget per Person" value="">
          <button type="button" class="inquiry-opt-trigger is-placeholder" id="${p}-budget-trigger" aria-haspopup="listbox" aria-expanded="false">
            <span class="inquiry-dest-trigger-text" id="${p}-budget-display">Select budget range</span>
            <svg class="inquiry-dest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div class="inquiry-opt-menu" id="${p}-budget-menu" role="dialog" aria-label="Budget per person">
            <ul class="inquiry-opt-list" id="${p}-budget-list" role="listbox" aria-label="Budget range options"></ul>
          </div>
        </div>
      </div>
    </div>

    <div class="inquiry-field inquiry-field-full">
      <label class="inquiry-label" for="${p}-notes">Message / Special Requirements</label>
      <textarea id="${p}-notes" name="message" class="inquiry-control inquiry-textarea" rows="3" data-field-label="Message / Special Requirements" placeholder="Tell us more about your trip..."></textarea>
    </div>

    <button type="submit" class="inquiry-submit-btn">SEND MY INQUIRY</button>

    <p class="inquiry-privacy-note">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zm-7-3a2 2 0 1 1 4 0v3h-4V7z"/>
      </svg>
      <span>Your details are only used to respond to your inquiry.</span>
    </p>
  `;
}

function buildFlagHTML(iso) {
  if (!iso || iso === 'OTHER') {
    return (
      '<span class="inquiry-flag-globe" aria-hidden="true">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<circle cx="12" cy="12" r="10"></circle>' +
          '<line x1="2" y1="12" x2="22" y2="12"></line>' +
          '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' +
        '</svg>' +
      '</span>'
    );
  }
  const lower = iso.toLowerCase();
  return (
    '<span class="inquiry-flag-slot">' +
      '<img class="inquiry-flag-img" src="https://flagcdn.com/w40/' + lower + '.png" srcset="https://flagcdn.com/w80/' + lower + '.png 2x" width="22" height="15" alt="" loading="lazy" onerror="this.style.display=\'none\';this.parentNode.classList.add(\'is-fallback\');">' +
      '<span class="inquiry-flag-fallback">' + iso + '</span>' +
    '</span>'
  );
}

/**
 * Attaches all interactive pickers for an inquiry form using the given ID prefix.
 */
export function initInquiryFormWidget(prefix, formEl) {
  const p = prefix;
  if (!formEl) return null;

  const picker = document.getElementById(`${p}-code-picker`);
  const codeInput = document.getElementById(`${p}-country-code`);
  const codeTrigger = document.getElementById(`${p}-code-trigger`);
  const codeFlag = document.getElementById(`${p}-code-flag`);
  const codeLabel = document.getElementById(`${p}-code-label`);
  const codeMenu = document.getElementById(`${p}-code-menu`);
  const codeSearch = document.getElementById(`${p}-code-search`);
  const codeList = document.getElementById(`${p}-code-list`);

  const countryPicker = document.getElementById(`${p}-country-picker`);
  const countryInput = document.getElementById(`${p}-country`);
  const countryTrigger = document.getElementById(`${p}-country-trigger`);
  const countryDisplay = document.getElementById(`${p}-country-display`);
  const countryMenu = document.getElementById(`${p}-country-menu`);
  const countrySearch = document.getElementById(`${p}-country-search`);
  const countryList = document.getElementById(`${p}-country-list`);

  const destPicker = document.getElementById(`${p}-dest-picker`);
  const destInput = document.getElementById(`${p}-destination`);
  const destTrigger = document.getElementById(`${p}-dest-trigger`);
  const destDisplay = document.getElementById(`${p}-dest-display`);
  const destMenu = document.getElementById(`${p}-dest-menu`);
  const destSearch = document.getElementById(`${p}-dest-search`);
  const destList = document.getElementById(`${p}-dest-list`);
  const destTabs = formEl.querySelectorAll('.inquiry-dest-tab');

  const datePicker = document.getElementById(`${p}-date-picker`);
  const dateInput = document.getElementById(`${p}-start-date`);
  const dateTrigger = document.getElementById(`${p}-date-trigger`);
  const dateIconBtn = document.getElementById(`${p}-date-icon-btn`);
  const dateMenu = document.getElementById(`${p}-date-menu`);
  const calPrev = document.getElementById(`${p}-cal-prev`);
  const calNext = document.getElementById(`${p}-cal-next`);
  const calMonth = document.getElementById(`${p}-cal-month`);
  const calYear = document.getElementById(`${p}-cal-year`);
  const calDays = document.getElementById(`${p}-cal-days`);
  const calClear = document.getElementById(`${p}-cal-clear`);
  const calToday = document.getElementById(`${p}-cal-today`);

  let selectedCountryName = 'Nepal';
  let userPickedCodeManually = false;
  let activeDestCat = 'all';
  const optionPickers = [];

  function closeAllOptionPickers(exceptId) {
    optionPickers.forEach((ctrl) => {
      if (ctrl.id !== exceptId) ctrl.close();
    });
  }

  function closeAllMenus(except) {
    if (except !== 'code') closeCodeMenu();
    if (except !== 'country') closeCountryMenu();
    if (except !== 'date') closeDateMenu();
    if (except !== 'dest') closeDestMenu();
    closeAllOptionPickers(except);
  }

  function hasOpenMenu() {
    return (
      (codeMenu && codeMenu.classList.contains('is-open')) ||
      (countryMenu && countryMenu.classList.contains('is-open')) ||
      (dateMenu && dateMenu.classList.contains('is-open')) ||
      (destMenu && destMenu.classList.contains('is-open')) ||
      optionPickers.some((ctrl) => ctrl.menu.classList.contains('is-open'))
    );
  }

  function updateCodeTrigger(item) {
    if (codeInput) codeInput.value = item.code;
    if (codeLabel) codeLabel.textContent = item.code;
    if (codeFlag) {
      const lower = item.iso.toLowerCase();
      codeFlag.classList.remove('is-fallback');
      codeFlag.innerHTML =
        '<img class="inquiry-flag-img" src="https://flagcdn.com/w40/' + lower + '.png" srcset="https://flagcdn.com/w80/' + lower + '.png 2x" width="22" height="15" alt="" onerror="this.style.display=\'none\';this.parentNode.classList.add(\'is-fallback\');">' +
        '<span class="inquiry-flag-fallback">' + item.iso + '</span>';
    }
  }

  function setSelectedCountry(item, syncCode) {
    if (!countryInput || !countryDisplay || !countryTrigger) return;
    countryInput.value = item.name;
    countryTrigger.classList.remove('is-placeholder');
    countryDisplay.innerHTML = buildFlagHTML(item.iso) + '<span class="inquiry-code-name">' + item.name + '</span>';
    if (syncCode && !userPickedCodeManually && item.code) {
      selectedCountryName = item.name;
      updateCodeTrigger(item);
    }
  }

  function renderDialList(query) {
    if (!codeList) return;
    const q = (query || '').trim().toLowerCase();
    const matches = DIAL_CODES.filter((item) => {
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.code.includes(q) || item.iso.toLowerCase().includes(q);
    });

    codeList.innerHTML = '';
    if (!matches.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'inquiry-code-empty';
      emptyLi.textContent = 'No matching country found';
      codeList.appendChild(emptyLi);
      return;
    }

    matches.forEach((item) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inquiry-code-option';
      btn.setAttribute('role', 'option');
      if (codeInput && codeInput.value === item.code && selectedCountryName === item.name) {
        btn.classList.add('is-selected');
      }

      btn.innerHTML =
        '<span class="inquiry-code-option-left">' +
          buildFlagHTML(item.iso) +
          '<span class="inquiry-code-name">' + item.name + '</span>' +
        '</span>' +
        '<span class="inquiry-code-dial">' + item.code + '</span>';

      btn.addEventListener('click', () => {
        userPickedCodeManually = true;
        selectedCountryName = item.name;
        updateCodeTrigger(item);
        if (countryInput && !countryInput.value) {
          setSelectedCountry(item, false);
        }
        closeCodeMenu();
      });

      li.appendChild(btn);
      codeList.appendChild(li);
    });
  }

  function renderCountryList(query) {
    if (!countryList) return;
    const q = (query || '').trim().toLowerCase();
    const matches = COUNTRY_ALPHA_LIST.filter((item) => {
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || (item.iso !== 'OTHER' && item.iso.toLowerCase().includes(q));
    });

    countryList.innerHTML = '';
    if (!matches.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'inquiry-code-empty';
      emptyLi.textContent = 'No matching country found';
      countryList.appendChild(emptyLi);
      return;
    }

    matches.forEach((item) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inquiry-code-option';
      btn.setAttribute('role', 'option');
      if (countryInput && countryInput.value === item.name) {
        btn.classList.add('is-selected');
      }

      btn.innerHTML =
        '<span class="inquiry-code-option-left">' +
          buildFlagHTML(item.iso) +
          '<span class="inquiry-code-name">' + item.name + '</span>' +
        '</span>';

      btn.addEventListener('click', () => {
        setSelectedCountry(item, true);
        closeCountryMenu();
      });

      li.appendChild(btn);
      countryList.appendChild(li);
    });
  }

  function openCodeMenu() {
    if (!codeMenu || !codeTrigger) return;
    closeAllMenus('code');
    renderDialList('');
    codeMenu.classList.add('is-open');
    codeTrigger.setAttribute('aria-expanded', 'true');
    if (codeSearch) {
      codeSearch.value = '';
      setTimeout(() => { codeSearch.focus(); }, 10);
    }
  }

  function closeCodeMenu() {
    if (!codeMenu || !codeTrigger) return;
    codeMenu.classList.remove('is-open');
    codeTrigger.setAttribute('aria-expanded', 'false');
    if (codeSearch) codeSearch.value = '';
  }

  function openCountryMenu() {
    if (!countryMenu || !countryTrigger) return;
    closeAllMenus('country');
    renderCountryList('');
    countryMenu.classList.add('is-open');
    countryTrigger.setAttribute('aria-expanded', 'true');
    if (countrySearch) {
      countrySearch.value = '';
      setTimeout(() => { countrySearch.focus(); }, 10);
    }
  }

  function closeCountryMenu() {
    if (!countryMenu || !countryTrigger) return;
    countryMenu.classList.remove('is-open');
    countryTrigger.setAttribute('aria-expanded', 'false');
    if (countrySearch) countrySearch.value = '';
  }

  if (codeTrigger && codeMenu) {
    codeTrigger.addEventListener('click', () => {
      if (codeMenu.classList.contains('is-open')) closeCodeMenu();
      else openCodeMenu();
    });
    if (codeSearch) {
      codeSearch.addEventListener('input', () => renderDialList(codeSearch.value));
    }
  }

  if (countryTrigger && countryMenu) {
    countryTrigger.addEventListener('click', () => {
      if (countryMenu.classList.contains('is-open')) closeCountryMenu();
      else openCountryMenu();
    });
    if (countrySearch) {
      countrySearch.addEventListener('input', () => renderCountryList(countrySearch.value));
    }
  }

  // Destination / Trek Picker
  function setSelectedDest(item) {
    if (!destInput || !destTrigger || !destDisplay) return;
    if (item) {
      destInput.value = item.name + (item.days && item.days !== 'Custom' ? ' (' + item.days + ')' : '');
      destTrigger.classList.remove('is-placeholder');
      destDisplay.innerHTML =
        '<span class="inquiry-dest-trigger-text">' + item.name + '</span>' +
        (item.days ? '<span class="inquiry-dest-days">' + item.days + '</span>' : '');
    } else {
      const placeholderText = destTrigger.getAttribute('data-placeholder') || 'Select your destination';
      destInput.value = '';
      destTrigger.classList.add('is-placeholder');
      destDisplay.innerHTML = '<span class="inquiry-dest-trigger-text">' + placeholderText + '</span>';
    }
  }

  function setDestinationByTitle(title) {
    const needle = (title || '').trim().toLowerCase();
    if (!needle) {
      setSelectedDest(null);
      return false;
    }
    const exact = DESTINATIONS.find((item) => item.name.toLowerCase() === needle);
    if (exact) {
      setSelectedDest(exact);
      return true;
    }
    const partial = DESTINATIONS.find(
      (item) => item.name.toLowerCase().includes(needle) || needle.includes(item.name.toLowerCase())
    );
    if (partial) {
      setSelectedDest(partial);
      return true;
    }
    return false;
  }

  function renderDestList(query) {
    if (!destList) return;
    const q = (query || '').trim().toLowerCase();
    const matches = DESTINATIONS.filter((item) => {
      if (activeDestCat !== 'all' && item.cat !== activeDestCat) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q) || item.days.toLowerCase().includes(q);
    });

    destList.innerHTML = '';
    if (!matches.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'inquiry-code-empty';
      emptyLi.textContent = 'No matching trek or tour package found';
      destList.appendChild(emptyLi);
      return;
    }

    let lastGroup = '';
    matches.forEach((item) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const grpLi = document.createElement('li');
        grpLi.className = 'inquiry-dest-group';
        grpLi.textContent = item.group;
        destList.appendChild(grpLi);
      }

      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inquiry-dest-option';
      btn.setAttribute('role', 'option');
      if (destInput && destInput.value && destInput.value.indexOf(item.name) === 0) {
        btn.classList.add('is-selected');
      }

      btn.innerHTML =
        '<span class="inquiry-dest-trigger-text">' + item.name + '</span>' +
        '<span class="inquiry-dest-days">' + item.days + '</span>';

      btn.addEventListener('click', () => {
        setSelectedDest(item);
        closeDestMenu();
      });

      li.appendChild(btn);
      destList.appendChild(li);
    });
  }

  function openDestMenu() {
    if (!destMenu || !destTrigger) return;
    closeAllMenus('dest');
    renderDestList(destSearch ? destSearch.value : '');
    destMenu.classList.add('is-open');
    destTrigger.setAttribute('aria-expanded', 'true');
    if (destSearch) {
      setTimeout(() => { destSearch.focus(); }, 10);
    }
  }

  function closeDestMenu() {
    if (!destMenu || !destTrigger) return;
    destMenu.classList.remove('is-open');
    destTrigger.setAttribute('aria-expanded', 'false');
    if (destSearch) destSearch.value = '';
  }

  if (destTrigger && destMenu) {
    destTrigger.addEventListener('click', () => {
      if (destMenu.classList.contains('is-open')) closeDestMenu();
      else openDestMenu();
    });
    if (destSearch) {
      destSearch.addEventListener('input', () => renderDestList(destSearch.value));
    }
    destTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeDestCat = tab.getAttribute('data-dest-cat') || 'all';
        destTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderDestList(destSearch ? destSearch.value : '');
      });
    });
  }

  // Typable Date Input + Calendar Popover
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const minYear = todayMidnight.getFullYear();
  const maxYear = minYear + 3;
  let viewYear = minYear;
  let viewMonth = todayMidnight.getMonth();
  let selectedDateObj = null;

  function formatDisplayDate(d) {
    return MONTH_SHORT[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }

  function formatISODate(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function parseTypedDate(raw) {
    const s = (raw || '').trim();
    if (!s) return null;

    const isoMatch = /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/.exec(s);
    if (isoMatch) {
      const y = Number(isoMatch[1]);
      const m = Number(isoMatch[2]) - 1;
      const d = Number(isoMatch[3]);
      const dt = new Date(y, m, d);
      if (dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d) return dt;
    }

    const slashMatch = /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/.exec(s);
    if (slashMatch) {
      const a = Number(slashMatch[1]);
      const b = Number(slashMatch[2]);
      const yr = Number(slashMatch[3]);
      const mo = a > 12 ? b - 1 : a - 1;
      const dy = a > 12 ? a : b;
      const dt2 = new Date(yr, mo, dy);
      if (dt2.getFullYear() === yr && dt2.getMonth() === mo && dt2.getDate() === dy) return dt2;
    }

    if (/[a-zA-Z]{3}/.test(s) && /\d{4}/.test(s)) {
      const parsed = new Date(s);
      if (!Number.isNaN(parsed.getTime())) {
        return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
      }
    }
    return null;
  }

  function initCalendarSelects() {
    if (calMonth) {
      calMonth.innerHTML = '';
      MONTH_NAMES.forEach((name, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = name;
        calMonth.appendChild(opt);
      });
    }
    if (calYear) {
      calYear.innerHTML = '';
      for (let y = minYear; y <= maxYear; y += 1) {
        const opt = document.createElement('option');
        opt.value = String(y);
        opt.textContent = String(y);
        calYear.appendChild(opt);
      }
    }
  }

  function renderCalendar() {
    if (!calDays) return;
    if (calMonth) calMonth.value = String(viewMonth);
    if (calYear) calYear.value = String(viewYear);
    if (calPrev) calPrev.disabled = viewYear === minYear && viewMonth <= todayMidnight.getMonth();
    if (calNext) calNext.disabled = viewYear === maxYear && viewMonth >= 11;

    calDays.innerHTML = '';
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let blank = 0; blank < firstDay; blank += 1) {
      const emptySpan = document.createElement('span');
      emptySpan.className = 'inquiry-cal-day is-empty';
      calDays.appendChild(emptySpan);
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const cellDate = new Date(viewYear, viewMonth, d);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inquiry-cal-day';
      btn.textContent = String(d);
      btn.setAttribute('aria-label', formatDisplayDate(cellDate));

      if (cellDate < todayMidnight) btn.disabled = true;
      if (cellDate.getTime() === todayMidnight.getTime()) btn.classList.add('is-today');
      if (selectedDateObj && cellDate.getTime() === selectedDateObj.getTime()) btn.classList.add('is-selected');

      btn.addEventListener('click', () => {
        setSelectedDate(cellDate);
        closeDateMenu();
      });

      calDays.appendChild(btn);
    }
  }

  function setSelectedDate(d) {
    selectedDateObj = d;
    if (d) {
      if (dateInput) dateInput.value = formatDisplayDate(d) + ' (' + formatISODate(d) + ')';
      if (dateTrigger) dateTrigger.value = formatDisplayDate(d);
    } else {
      if (dateInput) dateInput.value = '';
      if (dateTrigger) dateTrigger.value = '';
    }
  }

  function openDateMenu() {
    if (!dateMenu || !dateTrigger) return;
    closeAllMenus('date');
    if (selectedDateObj) {
      viewYear = selectedDateObj.getFullYear();
      viewMonth = selectedDateObj.getMonth();
    }
    renderCalendar();
    dateMenu.classList.add('is-open');
    dateTrigger.setAttribute('aria-expanded', 'true');
  }

  function closeDateMenu() {
    if (!dateMenu || !dateTrigger) return;
    dateMenu.classList.remove('is-open');
    dateTrigger.setAttribute('aria-expanded', 'false');
  }

  if (dateTrigger && dateMenu) {
    initCalendarSelects();
    dateTrigger.addEventListener('focus', () => {
      if (!dateMenu.classList.contains('is-open')) openDateMenu();
    });
    dateTrigger.addEventListener('click', () => {
      if (!dateMenu.classList.contains('is-open')) openDateMenu();
    });
    dateTrigger.addEventListener('input', () => {
      const raw = dateTrigger.value.trim();
      const parsed = parseTypedDate(raw);
      if (parsed && parsed.getFullYear() >= minYear && parsed.getFullYear() <= maxYear) {
        selectedDateObj = parsed;
        viewYear = parsed.getFullYear();
        viewMonth = parsed.getMonth();
        if (dateInput) dateInput.value = formatDisplayDate(parsed) + ' (' + formatISODate(parsed) + ')';
        if (dateMenu.classList.contains('is-open')) renderCalendar();
      } else {
        selectedDateObj = null;
        if (dateInput) dateInput.value = raw;
        if (dateMenu.classList.contains('is-open')) renderCalendar();
      }
    });
    dateTrigger.addEventListener('blur', () => {
      const parsed = parseTypedDate(dateTrigger.value);
      if (parsed && parsed.getFullYear() >= minYear && parsed.getFullYear() <= maxYear) {
        setSelectedDate(parsed);
      }
    });
    dateTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const parsed = parseTypedDate(dateTrigger.value);
        if (parsed && parsed.getFullYear() >= minYear && parsed.getFullYear() <= maxYear) {
          setSelectedDate(parsed);
        }
        closeDateMenu();
      }
    });
    if (dateIconBtn) {
      dateIconBtn.addEventListener('click', () => {
        if (dateMenu.classList.contains('is-open')) closeDateMenu();
        else {
          openDateMenu();
          dateTrigger.focus();
        }
      });
    }
    if (calPrev) {
      calPrev.addEventListener('click', () => {
        if (viewMonth === 0) { viewMonth = 11; viewYear -= 1; }
        else viewMonth -= 1;
        renderCalendar();
      });
    }
    if (calNext) {
      calNext.addEventListener('click', () => {
        if (viewMonth === 11) { viewMonth = 0; viewYear += 1; }
        else viewMonth += 1;
        renderCalendar();
      });
    }
    if (calMonth) {
      calMonth.addEventListener('change', () => {
        viewMonth = Number(calMonth.value);
        if (viewYear === minYear && viewMonth < todayMidnight.getMonth()) {
          viewMonth = todayMidnight.getMonth();
        }
        renderCalendar();
      });
    }
    if (calYear) {
      calYear.addEventListener('change', () => {
        viewYear = Number(calYear.value);
        if (viewYear === minYear && viewMonth < todayMidnight.getMonth()) {
          viewMonth = todayMidnight.getMonth();
        }
        renderCalendar();
      });
    }
    if (calClear) {
      calClear.addEventListener('click', () => {
        setSelectedDate(null);
        closeDateMenu();
      });
    }
    if (calToday) {
      calToday.addEventListener('click', () => {
        viewYear = todayMidnight.getFullYear();
        viewMonth = todayMidnight.getMonth();
        setSelectedDate(todayMidnight);
        closeDateMenu();
      });
    }
  }

  // Option Pickers: Travelers, Trip Duration, Budget per Person
  function setupOptionPicker(cfg) {
    const wrap = document.getElementById(cfg.pickerId);
    const hidden = document.getElementById(cfg.inputId);
    const trigger = document.getElementById(cfg.triggerId);
    const display = document.getElementById(cfg.displayId);
    const menu = document.getElementById(cfg.menuId);
    const list = document.getElementById(cfg.listId);
    if (!wrap || !hidden || !trigger || !display || !menu || !list) return null;

    function setValue(val, labelText) {
      hidden.value = val || '';
      if (val) {
        display.textContent = labelText || val;
        trigger.classList.remove('is-placeholder');
      } else {
        display.textContent = cfg.placeholder;
        trigger.classList.add('is-placeholder');
      }
    }

    function renderOptions() {
      list.innerHTML = '';
      cfg.options.forEach((opt) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'inquiry-opt-item';
        btn.setAttribute('role', 'option');
        if (hidden.value === opt.value) btn.classList.add('is-selected');

        btn.innerHTML =
          '<span>' + opt.label + '</span>' +
          (opt.tag ? '<span class="inquiry-opt-tag">' + opt.tag + '</span>' : '');

        btn.addEventListener('click', () => {
          setValue(opt.value, opt.display || opt.label);
          close();
        });

        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    function open() {
      closeAllMenus(cfg.id);
      renderOptions();
      menu.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    }

    function close() {
      menu.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', () => {
      if (menu.classList.contains('is-open')) close();
      else open();
    });

    const ctrl = { id: cfg.id, wrap, menu, trigger, close, setValue };
    optionPickers.push(ctrl);
    return ctrl;
  }

  const interestPicker = setupOptionPicker({
    id: 'interest',
    pickerId: `${p}-interest-picker`,
    inputId: `${p}-interest`,
    triggerId: `${p}-interest-trigger`,
    displayId: `${p}-interest-display`,
    menuId: `${p}-interest-menu`,
    listId: `${p}-interest-list`,
    placeholder: 'Select an option',
    options: [
      { value: 'Trekking in Nepal', label: 'Trekking in Nepal', tag: 'Treks' },
      { value: 'Everest Region Treks', label: 'Everest Region Treks', tag: 'Khumbu' },
      { value: 'Annapurna Region Treks', label: 'Annapurna Region Treks', tag: 'Annapurna' },
      { value: 'Manaslu & Tsum Valley', label: 'Manaslu & Tsum Valley', tag: 'Restricted' },
      { value: 'Langtang & Gosaikunda', label: 'Langtang & Gosaikunda', tag: 'Near KTM' },
      { value: 'Mustang / Dolpo / Remote Treks', label: 'Mustang / Dolpo / Remote Treks', tag: 'Wilderness' },
      { value: 'Peak Climbing & Expeditions', label: 'Peak Climbing & Expeditions', tag: '6,000m+' },
      { value: 'Nepal Cultural & Safari Tours', label: 'Nepal Cultural & Safari Tours', tag: 'Tours' },
      { value: 'Custom Itinerary Request', label: 'Custom Itinerary Request', tag: 'Tailored' },
      { value: 'Group or Private Departure', label: 'Group or Private Departure', tag: 'Group / Private' },
      { value: 'Existing Booking / Support', label: 'Existing Booking / Support', tag: 'Support' },
      { value: 'Partnership / B2B / Press', label: 'Partnership / B2B / Press', tag: 'B2B' }
    ]
  });

  const travelersPicker = setupOptionPicker({
    id: 'travelers',
    pickerId: `${p}-travelers-picker`,
    inputId: `${p}-travelers`,
    triggerId: `${p}-travelers-trigger`,
    displayId: `${p}-travelers-display`,
    menuId: `${p}-travelers-menu`,
    listId: `${p}-travelers-list`,
    placeholder: 'Select number',
    options: [
      { value: '1 Traveler (Solo)', label: '1 Traveler (Solo)', tag: 'Solo' },
      { value: '2 Travelers', label: '2 Travelers', tag: 'Pair / Couple' },
      { value: '3-4 Travelers', label: '3 – 4 Travelers', tag: 'Small Group' },
      { value: '5-8 Travelers', label: '5 – 8 Travelers', tag: 'Group Discount' },
      { value: '9-12 Travelers', label: '9 – 12 Travelers', tag: 'Large Group' },
      { value: '13+ Travelers', label: '13+ Travelers (Custom Group)', tag: 'Expedition' }
    ]
  });

  const travMinus = document.getElementById(`${p}-trav-minus`);
  const travPlus = document.getElementById(`${p}-trav-plus`);
  const travCountEl = document.getElementById(`${p}-trav-count`);
  const travApply = document.getElementById(`${p}-trav-apply`);
  let exactTravelers = 2;

  if (travMinus && travPlus && travCountEl && travApply && travelersPicker) {
    travMinus.addEventListener('click', () => {
      if (exactTravelers > 1) {
        exactTravelers -= 1;
        travCountEl.textContent = String(exactTravelers);
      }
    });
    travPlus.addEventListener('click', () => {
      if (exactTravelers < 50) {
        exactTravelers += 1;
        travCountEl.textContent = String(exactTravelers);
      }
    });
    travApply.addEventListener('click', () => {
      const label = exactTravelers === 1 ? '1 Traveler (Solo)' : `${exactTravelers} Travelers`;
      travelersPicker.setValue(label, label);
      travelersPicker.close();
    });
  }

  const durationPicker = setupOptionPicker({
    id: 'duration',
    pickerId: `${p}-duration-picker`,
    inputId: `${p}-duration`,
    triggerId: `${p}-duration-trigger`,
    displayId: `${p}-duration-display`,
    menuId: `${p}-duration-menu`,
    listId: `${p}-duration-list`,
    placeholder: 'Select duration',
    options: [
      { value: '1-5 Days', label: '1 – 5 Days (Short Trek / Tour)', tag: 'Short' },
      { value: '6-9 Days', label: '6 – 9 Days (1 Week Trek)', tag: '1 Week' },
      { value: '10-14 Days', label: '10 – 14 Days (Classic 2-Week Trek)', tag: 'Classic' },
      { value: '15-20 Days', label: '15 – 20 Days (High Pass / Expedition)', tag: 'Extended' },
      { value: '21+ Days', label: '21+ Days (Remote Wilderness)', tag: 'Expedition' },
      { value: 'Flexible', label: 'Flexible Duration', tag: 'Open' }
    ]
  });

  const budgetPicker = setupOptionPicker({
    id: 'budget',
    pickerId: `${p}-budget-picker`,
    inputId: `${p}-budget`,
    triggerId: `${p}-budget-trigger`,
    displayId: `${p}-budget-display`,
    menuId: `${p}-budget-menu`,
    listId: `${p}-budget-list`,
    placeholder: 'Select budget range',
    options: [
      { value: 'Under $600 USD', label: 'Under $600 USD', tag: 'Short / Budget' },
      { value: '$600 - $1,000 USD', label: '$600 – $1,000 USD', tag: 'Standard' },
      { value: '$1,000 - $1,600 USD', label: '$1,000 – $1,600 USD', tag: 'Popular' },
      { value: '$1,600 - $2,500 USD', label: '$1,600 – $2,500 USD', tag: 'Comfort / Peak' },
      { value: '$2,500+ USD (Luxury / Heli)', label: '$2,500+ USD (Luxury / Helicopter)', tag: 'Luxury' },
      { value: 'Flexible / Need Quote', label: 'Flexible / Need Quote', tag: 'Custom' }
    ]
  });

  function resetWidgetState() {
    userPickedCodeManually = false;
    selectedCountryName = 'Nepal';
    updateCodeTrigger({ iso: 'NP', name: 'Nepal', code: '+977' });
    if (countryInput && countryDisplay && countryTrigger) {
      countryInput.value = '';
      countryTrigger.classList.add('is-placeholder');
      countryDisplay.innerHTML = '<span>Select your country</span>';
    }
    setSelectedDate(null);
    setSelectedDest(null);
    exactTravelers = 2;
    if (travCountEl) travCountEl.textContent = '2';
    if (interestPicker) interestPicker.setValue('');
    if (travelersPicker) travelersPicker.setValue('');
    if (durationPicker) durationPicker.setValue('');
    if (budgetPicker) budgetPicker.setValue('');
    closeAllMenus();
  }

  document.addEventListener('click', (e) => {
    if (!formEl.isConnected) return;
    if (picker && !picker.contains(e.target)) closeCodeMenu();
    if (countryPicker && !countryPicker.contains(e.target)) closeCountryMenu();
    if (datePicker && !datePicker.contains(e.target)) closeDateMenu();
    if (destPicker && !destPicker.contains(e.target)) closeDestMenu();
    optionPickers.forEach((ctrl) => {
      if (!ctrl.wrap.contains(e.target)) ctrl.close();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !formEl.isConnected) return;
    let closedInner = false;
    if (codeMenu && codeMenu.classList.contains('is-open')) { closeCodeMenu(); codeTrigger.focus(); closedInner = true; }
    if (countryMenu && countryMenu.classList.contains('is-open')) { closeCountryMenu(); countryTrigger.focus(); closedInner = true; }
    if (dateMenu && dateMenu.classList.contains('is-open')) { closeDateMenu(); dateTrigger.focus(); closedInner = true; }
    if (destMenu && destMenu.classList.contains('is-open')) { closeDestMenu(); destTrigger.focus(); closedInner = true; }
    optionPickers.forEach((ctrl) => {
      if (ctrl.menu.classList.contains('is-open')) {
        ctrl.close();
        ctrl.trigger.focus();
        closedInner = true;
      }
    });
    if (closedInner) e.stopPropagation();
  });

  formEl.addEventListener('reset', resetWidgetState);

  return {
    setDestinationByTitle,
    setDateByIso: (isoOrText) => {
      const parsed = parseTypedDate(isoOrText);
      if (parsed) {
        viewYear = parsed.getFullYear();
        viewMonth = parsed.getMonth();
        setSelectedDate(parsed);
        return true;
      }
      return false;
    },
    setMessageValue: (text) => {
      const notesEl = formEl.querySelector(`#${p}-notes`) || formEl.querySelector('textarea[name="message"]');
      if (notesEl) {
        notesEl.value = text || '';
        return true;
      }
      return false;
    },
    setInterestValue: (val, label) => {
      if (interestPicker) interestPicker.setValue(val, label);
    },
    closeAllMenus,
    hasOpenMenu,
    resetWidgetState
  };
}
