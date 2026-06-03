import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useLanguage } from '../../hooks/useLanguage';
import { useAllSubmissions } from '../../hooks/useSubmissions';
import { useAuth } from '../../hooks/useAuth';

const pageTitles: Record<string, string[]> = {
  '/dashboard': ['Kabinet', 'Кабинет'],
  '/submit': ['Ish yuborish', 'Отправить работу'],
  '/my-submissions': ['Mening ishlarim', 'Мои работы'],
  '/admin': ['Admin Dashboard', 'Admin Dashboard'],
  '/admin/submissions': ['Barcha yuborishlar', 'Все работы'],
  '/admin/users': ['Foydalanuvchilar', 'Пользователи'],
  '/ratings': ['Reyting', 'Рейтинг'],
  '/statistics': ['Statistika', 'Статистика'],
  '/viewer': ['Baholash', 'Оценивание'],
};

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { lang } = useLanguage();
  const { profile } = useAuth();
  const { data: allSubs } = useAllSubmissions();

  const titles = pageTitles[location.pathname] ?? ['', ''];
  const title = lang === 'uz' ? titles[0] : titles[1];
  const pendingCount = profile?.role === 'admin' ? (allSubs?.filter(s => s.status === 'pending').length ?? 0) : 0;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col lg:ml-60 min-w-0">
        <Header onMenuClick={() => setSidebarOpen(true)} title={title} pendingCount={pendingCount} />
        <main className="flex-1 p-4 lg:p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
