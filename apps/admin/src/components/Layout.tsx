import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Compass,
  FileText,
  Globe,
  History,
  Home,
  Image,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquareQuote,
  Mountain,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { humanizeEnum } from '../lib/errorFormat';
import { CommandPalette, QuickNavTarget } from './ui/CommandPalette';

type NavSection = 'Home' | 'Daily Operations' | 'Trips & Places' | 'Website Content' | 'Business & Team';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  permission: string;
  anyPermissions?: string[];
  section: NavSection;
  badgeKey?: 'newInquiries' | 'pendingBookingRequests';
  badgeTone?: 'emerald' | 'amber';
  keywords?: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: Home, permission: 'dashboard:read', section: 'Home', keywords: 'dashboard overview today' },
  {
    to: '/inquiries',
    label: 'Customer Inquiries',
    icon: Mail,
    permission: 'inquiries:read',
    section: 'Daily Operations',
    badgeKey: 'newInquiries',
    badgeTone: 'emerald',
    keywords: 'leads messages contact email',
  },
  {
    to: '/bookings',
    label: 'Bookings',
    icon: CalendarCheck,
    permission: 'bookings:read',
    section: 'Daily Operations',
    badgeKey: 'pendingBookingRequests',
    badgeTone: 'amber',
    keywords: 'reservations quotes requests',
  },
  {
    to: '/departures',
    label: 'Departures',
    icon: CalendarDays,
    permission: 'packages:read',
    anyPermissions: ['packages:read', 'tours:read'],
    section: 'Daily Operations',
    keywords: 'departures dates schedule group joining availability spots fixed dates',
  },
  { to: '/packages', label: 'Treks', icon: Mountain, permission: 'packages:read', section: 'Trips & Places', keywords: 'trekking packages everest annapurna' },
  { to: '/tours', label: 'Tours', icon: Compass, permission: 'tours:read', section: 'Trips & Places', keywords: 'tour packages cultural safari heli' },
  { to: '/destinations', label: 'Regions & Places', icon: MapPin, permission: 'destinations:read', section: 'Trips & Places', keywords: 'destinations regions nepal' },
  { to: '/blogs', label: 'Blog & Guides', icon: BookOpen, permission: 'blogs:read', section: 'Website Content', keywords: 'articles posts stories' },
  { to: '/news', label: 'News & Updates', icon: Newspaper, permission: 'blogs:read', section: 'Website Content', keywords: 'news trail updates permits lukla dispatches announcements' },
  { to: '/pages', label: 'Website Pages', icon: FileText, permission: 'pages:read', section: 'Website Content', keywords: 'about contact static pages' },
  { to: '/guides', label: 'Leaders & Guides', icon: UserCheck, permission: 'pages:read', section: 'Website Content', keywords: 'leaders guides team profiles sherpa gurung bio' },
  {
    to: '/testimonials-faqs',
    label: 'Reviews & FAQs',
    icon: MessageSquareQuote,
    permission: 'faqs:manage',
    anyPermissions: ['faqs:manage', 'testimonials:manage'],
    section: 'Website Content',
    keywords: 'testimonials reviews questions faqs feedback',
  },
  { to: '/media', label: 'Photos & Media', icon: Image, permission: 'media:read', section: 'Website Content', keywords: 'images gallery upload photos' },
  { to: '/settings', label: 'Business Settings', icon: Settings, permission: 'settings:read', section: 'Business & Team', keywords: 'contact phone whatsapp social' },
  { to: '/seo', label: 'Search & Links', icon: Globe, permission: 'seo:read', section: 'Business & Team', keywords: 'seo google redirects meta' },
  { to: '/users', label: 'Team & Access', icon: Users, permission: 'users:manage', section: 'Business & Team', keywords: 'staff users roles permissions' },
  { to: '/activity-logs', label: 'Recent Changes', icon: History, permission: 'activity_logs:read', section: 'Business & Team', keywords: 'audit history logs' },
];

const SECTIONS: NavSection[] = ['Home', 'Daily Operations', 'Trips & Places', 'Website Content', 'Business & Team'];

interface BadgeCounts {
  newInquiries: number;
  pendingBookingRequests: number;
}

const SIDEBAR_COLLAPSED_KEY = 'nht-admin-sidebar-collapsed';

export function Layout() {
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [badges, setBadges] = useState<BadgeCounts>({ newInquiries: 0, pendingBookingRequests: 0 });

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(sidebarCollapsed));
    } catch {
      // Ignore storage errors (e.g., private browsing)
    }
  }, [sidebarCollapsed]);

  // Close mobile drawer when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Global Cmd/Ctrl + K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load lightweight sidebar badges (gracefully silent if user lacks dashboard:read)
  useEffect(() => {
    if (!hasPermission('dashboard:read')) return;
    let active = true;
    const refresh = () => {
      apiRequest<{ counts: BadgeCounts; navBadges?: BadgeCounts }>('/api/v1/admin/dashboard/stats')
        .then((res) => {
          if (!active) return;
          const b = res.data.navBadges || res.data.counts;
          setBadges({
            newInquiries: b.newInquiries || 0,
            pendingBookingRequests: b.pendingBookingRequests || 0,
          });
        })
        .catch(() => {});
    };
    refresh();
    const interval = window.setInterval(refresh, 60_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [hasPermission, location.pathname]);

  const canSeeNavItem = (item: NavItem) =>
    item.anyPermissions
      ? item.anyPermissions.some((perm) => hasPermission(perm))
      : hasPermission(item.permission);

  const navTargets: QuickNavTarget[] = useMemo(
    () =>
      NAV_ITEMS.filter((item) => canSeeNavItem(item)).map((item) => ({
        to: item.to,
        label: item.label,
        section: item.section,
        keywords: item.keywords,
      })),
    [hasPermission]
  );

  const primaryRole = user?.roles[0] ? humanizeEnum(user.roles[0]) : 'Team Member';

  return (
    <div className="cms-shell">
      <div
        className={`nht-sidebar-backdrop${mobileMenuOpen ? ' open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="cms-workspace-sidebar"
        className={`cms-sidebar${mobileMenuOpen ? ' mobile-open' : ''}${sidebarCollapsed ? ' collapsed' : ''}`}
      >
        <div className="cms-brand">
          <div className="cms-brand-lockup">
            <img
              src="/logo.png"
              alt="Namaste Hiking Trek Logo"
              className="cms-brand-logo"
              width={40}
              height={40}
            />
            <div style={{ minWidth: 0 }}>
              <div className="cms-brand-title">NAMASTE HIKING</div>
              <div className="cms-brand-sub">Team Workspace</div>
            </div>
            <button
              type="button"
              className="nht-sidebar-collapse-btn"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Hide sidebar"
              aria-controls="cms-workspace-sidebar"
              aria-expanded={!sidebarCollapsed}
              title="Hide sidebar"
            >
              <PanelLeftClose size={16} />
            </button>
            <button
              type="button"
              className="nht-sidebar-close-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <nav className="cms-nav" aria-label="Workspace Navigation">
          {SECTIONS.map((section) => {
            const visible = NAV_ITEMS.filter(
              (item) => item.section === section && canSeeNavItem(item)
            );
            if (visible.length === 0) return null;
            return (
              <div key={section}>
                {section !== 'Home' && <div className="cms-nav-section">{section}</div>}
                {visible.map((item) => {
                  const Icon = item.icon;
                  const count = item.badgeKey ? badges[item.badgeKey] : 0;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) => `cms-nav-link${isActive ? ' active' : ''}`}
                    >
                      <div className="nht-nav-link-inner">
                        <span className="nht-nav-link-left">
                          <Icon size={17} />
                          <span>{item.label}</span>
                        </span>
                        {count > 0 && (
                          <span className={`nht-nav-badge${item.badgeTone === 'amber' ? ' amber' : ''}`}>
                            {count > 99 ? '99+' : count}
                          </span>
                        )}
                      </div>
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="cms-main">
        <header className="cms-topbar">
          <div className="nht-topbar-left">
            <button
              type="button"
              className="nht-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            {sidebarCollapsed && (
              <button
                type="button"
                className="nht-sidebar-expand-btn"
                onClick={() => setSidebarCollapsed(false)}
                aria-label="Show sidebar"
                aria-controls="cms-workspace-sidebar"
                aria-expanded={false}
                title="Show sidebar"
              >
                <PanelLeftOpen size={16} />
              </button>
            )}
            <button
              type="button"
              className="nht-quick-search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Quick search"
            >
              <Search size={14} />
              <span className="nht-quick-search-label">Search treks, guests, pages…</span>
              <span className="nht-quick-search-kbd">Ctrl K</span>
            </button>
          </div>

          <div className="cms-user-chip">
            <span>{user?.fullName}</span>
            <span className="cms-role-pill">{primaryRole}</span>
            <button type="button" className="btn btn-secondary" onClick={() => void logout()}>
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <main className="cms-content">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} navTargets={navTargets} />
    </div>
  );
}
