import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, UploadCloud, History, Settings, LogOut, Sparkles } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'New Analysis', icon: UploadCloud },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-text-primary lg:flex">
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <Logo />
          <Sparkles size={16} className="text-accent" />
        </div>
        <nav className="flex-1 px-4 py-5 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-primary to-secondary text-accent-ink shadow-sm'
                    : 'text-text-secondary hover:bg-surface-secondary hover:text-text-primary'
                }`
              }
            >
              <Icon size={16} strokeWidth={2} className="opacity-100 text-current" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[20px] border border-border bg-card p-4 text-text-primary shadow-[0_8px_20px_-12px_rgba(15,23,42,0.16)]"
          >
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-accent-dim text-[11px] font-semibold flex items-center justify-center shrink-0 text-text-primary">
                {user?.avatarInitials || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{user?.name}</p>
                <p className="text-xs text-text-secondary truncate">{user?.email}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              className="mt-4 w-full"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              <LogOut size={15} /> Sign out
            </Button>
          </motion.div>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="sticky top-0 z-20 border-b border-border bg-surface/80 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Logo size={18} />
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-text-secondary"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar">
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-primary to-secondary text-accent-ink'
                      : 'border border-border bg-surface text-text-secondary'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>
        <main className="min-h-screen">{children}</main>
      </div>
    </div>
  );
}
