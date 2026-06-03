import { Menu, Bell, Globe } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  onMenuClick: () => void;
  title: string;
  pendingCount?: number;
}

export function Header({ onMenuClick, title, pendingCount = 0 }: Props) {
  const { lang, setLang } = useLanguage();
  const { profile } = useAuth();

  return (
    <header className="h-15 bg-white border-b border-primary-100 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-primary-50 rounded-xl">
          <Menu size={20} className="text-primary-600" />
        </button>
        <h1 className="font-semibold text-primary-900 text-base">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setLang(lang === 'uz' ? 'ru' : 'uz')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-primary-200 hover:bg-primary-50 text-sm font-medium text-primary-600 transition-colors"
        >
          <Globe size={15} />
          {lang === 'uz' ? "O'z" : 'Рус'}
        </button>

        {profile?.role === 'admin' && (
          <button className="relative p-2 hover:bg-primary-50 rounded-xl">
            <Bell size={18} className="text-primary-600" />
            {pendingCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {pendingCount > 9 ? '9+' : pendingCount}
              </span>
            )}
          </button>
        )}

        <div className="flex items-center gap-2 pl-2 border-l border-primary-100">
          <div className="w-8 h-8 bg-accent-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {profile?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? '?'}
          </div>
          <span className="text-sm font-medium text-primary-800 hidden sm:block">
            {profile?.full_name?.split(' ')[0]}
          </span>
        </div>
      </div>
    </header>
  );
}
