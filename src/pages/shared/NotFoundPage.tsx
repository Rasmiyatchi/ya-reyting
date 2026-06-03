import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="font-display text-8xl font-bold text-primary-800 mb-4">404</div>
        <h2 className="text-xl font-semibold text-primary-900 mb-2">Sahifa topilmadi</h2>
        <p className="text-primary-400 mb-8">Siz qidirayotgan sahifa mavjud emas</p>
        <Link to="/" className="btn-primary">Bosh sahifaga qaytish</Link>
      </div>
    </div>
  );
}
