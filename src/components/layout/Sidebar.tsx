import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, LayoutDashboard, Send, FileText, Users,
  BarChart2, Star, LogOut, X, BookOpen, ClipboardCheck,
} from 'lucide-react';
import { cn } from '../../lib/cn';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

interface Props { open: boolean; onClose: () => void; }

export function Sidebar({ open, onClose }: Props) {
  const { profile, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const adminNav = [
    { to: '/admin', icon: LayoutDashboard, label: t.nav.dashboard, end: true },
    { to: '/admin/submissions', icon: FileText, label: t.nav.allSubmissions },
    { to: '/ratings', icon: Star, label: t.nav.ratings },
    { to: '/statistics', icon: BarChart2, label: t.nav.statistics },
    { to: '/admin/users', icon: Users, label: t.nav.users },
  ];
  const leaderNav = [
    { to: '/dashboard', icon: LayoutDashboard, label: t.nav.dashboard },
    { to: '/submit', icon: Send, label: t.nav.submit },
    { to: '/my-submissions', icon: FileText, label: t.nav.mySubmissions },
    { to: '/ratings', icon: Star, label: t.nav.ratings },
  ];
  const viewerNav = [
    { to: '/viewer', icon: ClipboardCheck, label: 'Baholash' },
    { to: '/ratings', icon: Star, label: t.nav.ratings },
    { to: '/statistics', icon: BarChart2, label: t.nav.statistics },
  ];

  const nav = profile?.role === 'admin' ? adminNav : profile?.role === 'leader' ? leaderNav : viewerNav;

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />}
      <aside className={cn(
        'fixed top-0 left-0 h-full w-60 bg-primary-900 flex flex-col z-40 transition-transform duration-300',
        'lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex items-center justify-between px-5 py-5 border-b border-primary-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent-500 rounded-lg flex items-center justify-center">
              <BookOpen size={16} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm leading-tight">YAKMT</div>
              <div className="text-primary-400 text-xs">CDPU</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 hover:bg-primary-800 rounded-lg">
            <X size={16} className="text-primary-400" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <NavLink to="/" onClick={onClose} className={({ isActive }) => cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all',
            isActive ? 'bg-accent-500/20 text-accent-400 border-l-2 border-accent-400' : 'text-primary-300 hover:bg-primary-800 hover:text-white'
          )} end>
            <Home size={17} />
            <span>{t.nav.home}</span>
          </NavLink>

          <div className="pt-2 pb-1 px-3">
            <span className="text-xs text-primary-600 uppercase tracking-wider font-semibold">
              {profile?.role === 'admin' ? 'Admin panel' : 'Menyu'}
            </span>
          </div>

          {nav.map(item => (
            <NavLink key={item.to} to={item.to} end={('end' in item) ? true : false} onClick={onClose}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all',
                isActive ? 'bg-accent-500/20 text-accent-400 border-l-2 border-accent-400' : 'text-primary-300 hover:bg-primary-800 hover:text-white'
              )}>
              <item.icon size={17} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-primary-700">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-accent-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-medium truncate">{profile?.full_name}</div>
              <div className="text-primary-400 text-xs truncate">{profile?.role}</div>
            </div>
          </div>
          <button onClick={async () => { await signOut(); navigate('/login'); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-primary-300 hover:bg-red-500/10 hover:text-red-400 transition-all">
            <LogOut size={17} />
            <span>{t.auth.logout}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
