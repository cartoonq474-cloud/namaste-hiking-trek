import {
  Activity,
  BookOpen,
  CalendarCheck,
  Compass,
  FileText,
  Globe,
  Image,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  MessageSquareQuote,
  Mountain,
  Settings,
  Users,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  permission: string;
  section: 'Core' | 'Content' | 'CRM' | 'System';
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard:read', section: 'Core' },
  { to: '/packages', label: 'Trekking Packages', icon: Mountain, permission: 'packages:read', section: 'Content' },
  { to: '/tours', label: 'Tour Packages', icon: Compass, permission: 'tours:read', section: 'Content' },
  { to: '/destinations', label: 'Destinations & Regions', icon: MapPin, permission: 'destinations:read', section: 'Content' },
  { to: '/blogs', label: 'Blog Articles', icon: BookOpen, permission: 'blogs:read', section: 'Content' },
  { to: '/pages', label: 'Static Pages', icon: FileText, permission: 'pages:read', section: 'Content' },
  { to: '/media', label: 'Media Library', icon: Image, permission: 'media:read', section: 'Content' },
  { to: '/testimonials-faqs', label: 'Testimonials & FAQs', icon: MessageSquareQuote, permission: 'faqs:manage', section: 'Content' },
  { to: '/inquiries', label: 'Inquiries', icon: Mail, permission: 'inquiries:read', section: 'CRM' },
  { to: '/bookings', label: 'Booking Requests', icon: CalendarCheck, permission: 'bookings:read', section: 'CRM' },
  { to: '/seo', label: 'SEO & Redirects', icon: Globe, permission: 'seo:read', section: 'System' },
  { to: '/settings', label: 'Site Settings', icon: Settings, permission: 'settings:read', section: 'System' },
  { to: '/users', label: 'Staff Users', icon: Users, permission: 'users:manage', section: 'System' },
  { to: '/activity-logs', label: 'Activity Logs', icon: Activity, permission: 'activity_logs:read', section: 'System' },
];

export function Layout() {
  const { user, logout, hasPermission } = useAuth();
  const sections: Array<'Core' | 'Content' | 'CRM' | 'System'> = ['Core', 'Content', 'CRM', 'System'];

  return (
    <div className="cms-shell">
      <aside className="cms-sidebar">
        <div className="cms-brand">
          <div className="cms-brand-lockup">
            <img
              src="/logo.png"
              alt="Namaste Hiking Trek Logo"
              className="cms-brand-logo"
              width={40}
              height={40}
            />
            <div>
              <div className="cms-brand-title">NAMASTE HIKING TREK</div>
              <div className="cms-brand-sub">Production CMS</div>
            </div>
          </div>
        </div>
        <nav className="cms-nav" aria-label="Admin Navigation">
          {sections.map((section) => {
            const visible = NAV_ITEMS.filter(
              (item) => item.section === section && hasPermission(item.permission)
            );
            if (visible.length === 0) return null;
            return (
              <div key={section}>
                {section !== 'Core' && <div className="cms-nav-section">{section}</div>}
                {visible.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) => `cms-nav-link${isActive ? ' active' : ''}`}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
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
          <div style={{ fontSize: '0.85rem', color: 'var(--nht-muted)' }}>
            Himalayan Operations & Content Control Center
          </div>
          <div className="cms-user-chip">
            <span>{user?.fullName}</span>
            {user?.roles.map((r) => (
              <span key={r} className="cms-role-pill">
                {r.replace(/_/g, ' ')}
              </span>
            ))}
            <button type="button" className="btn btn-secondary" onClick={() => void logout()}>
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="cms-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
