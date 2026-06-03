import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email) { setError('Email majburiy'); return; }
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch {
      setError('Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-md card">
        <Link to="/login" className="flex items-center gap-2 text-sm text-primary-500 hover:text-primary-700 mb-6">
          <ArrowLeft size={16} /> Orqaga
        </Link>

        {sent ? (
          <div className="text-center py-6">
            <CheckCircle size={48} className="text-accent-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-primary-900 mb-2">{t.auth.resetSent}</h2>
            <p className="text-sm text-primary-400">{email} manziliga yuborildi</p>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-primary-900 mb-1">{t.auth.resetPassword}</h2>
            <p className="text-sm text-primary-400 mb-6">Email manzilingizni kiriting</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-400" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="input-field pl-10" placeholder="email@cdpu.uz" />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button type="submit" disabled={loading} className="btn-accent w-full flex items-center justify-center gap-2">
                {loading && <LoadingSpinner size="sm" />}
                {t.auth.resetPassword}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
