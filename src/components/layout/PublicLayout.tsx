import { Link, Outlet } from 'react-router-dom';
import { BookOpen, Globe } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export function PublicLayout() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-primary-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-800 rounded-lg flex items-center justify-center">
              <BookOpen size={16} className="text-white" />
            </div>
            <span className="font-bold text-primary-900 text-sm">{t.appTitle}</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/ratings" className="text-sm text-primary-600 hover:text-primary-900 font-medium">{t.nav.ratings}</Link>
            <Link to="/statistics" className="text-sm text-primary-600 hover:text-primary-900 font-medium">{t.nav.statistics}</Link>
            <button onClick={() => setLang(lang === 'uz' ? 'ru' : 'uz')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-primary-200 text-xs text-primary-600 hover:bg-primary-50">
              <Globe size={13} />{lang === 'uz' ? "O'z" : 'Рус'}
            </button>
            <Link to="/login" className="btn-primary !py-2 !px-3 text-xs">{t.auth.login}</Link>
          </div>
        </div>
      </header>
      <main><Outlet /></main>
    </div>
  );
}
