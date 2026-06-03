import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Globe, BookOpen } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export function LoginPage() {
  const { signIn, profile } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      navigate(profile.role === 'admin' ? '/admin' : profile.role === 'leader' ? '/dashboard' : profile.role === 'viewer' ? '/viewer' : '/ratings', { replace: true });
    }
  }, [profile, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email) { setError("Email majburiy"); return; }
    if (!password) { setError("Parol majburiy"); return; }
    setLoading(true);
    try {
      await signIn(email, password);
    } catch {
      setError(t.auth.invalidCredentials);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-[480px] bg-primary-800 text-white p-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 opacity-90" />
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-accent-500 rounded-xl flex items-center justify-center">
              <BookOpen size={20} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-lg leading-tight">YAKMT</div>
              <div className="text-primary-300 text-xs">Monitoring Tizimi</div>
            </div>
          </div>

          <div className="flex-1">
            <h1 className="font-display text-4xl font-bold leading-tight mb-3">
              Yoshlar<br />Akademiyasi
            </h1>
            <p className="text-primary-200 text-base mb-10">
              Faoliyat ko'rsatkichlarini kuzatib boruvchi professional platforma
            </p>

            <div className="grid grid-cols-3 gap-4 mb-10">
              {[
                { num: '16', label: 'Indikator' },
                { num: '∞', label: 'Universitet' },
                { num: '⚡', label: 'Real-time' },
              ].map(s => (
                <div key={s.label} className="bg-white/10 rounded-2xl p-4 text-center backdrop-blur-sm">
                  <div className="text-2xl font-bold text-accent-300">{s.num}</div>
                  <div className="text-xs text-primary-300 mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
              <h3 className="font-semibold text-sm mb-3 text-accent-300">Yoshlar Akademiyasi haqida</h3>
              <p className="text-xs text-primary-300 leading-relaxed">
                Yoshlar akademiyasi — ilmiy innovatsion sohada faoliyat yuritayotgan iqtidorli yoshlarning
                tashabbuslarini qo'llab-quvvatlash, mamlakat ilm-fanining xalqaro miqyosidagi
                raqobatdoshligini ta'minlash, mavjud ilmiy maktablar salohiyatini yanada mustahkamlash
                hamda ularning innovatsion salohiyatini rivojlantirish maqsadida tashkil etilgan platforma
                hisoblanadi.
              </p>
            </div>
          </div>

          <div className="text-primary-500 text-xs">
            © 2025 CDPU • Yoshlar Akademiyasi Ko'rsatkichlari Monitoring Tizimi
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-primary-800 rounded-lg flex items-center justify-center">
              <BookOpen size={16} className="text-white" />
            </div>
            <span className="font-bold text-primary-900">YAKMT</span>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-primary-900">{t.auth.login}</h2>
                <p className="text-sm text-primary-400 mt-1">Hisobingizga kiring</p>
              </div>
              <button onClick={() => setLang(lang === 'uz' ? 'ru' : 'uz')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary-200 text-xs text-primary-600 hover:bg-primary-50">
                <Globe size={13} />{lang === 'uz' ? "O'z" : 'Рус'}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-1.5">{t.auth.email}</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input-field pl-10"
                    placeholder="example@cdpu.uz"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-1.5">{t.auth.password}</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="input-field pl-10 pr-10"
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400 hover:text-primary-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <div className="flex justify-end">
                <a
                  href="mailto:odiljondata@gmail.com?subject=Parol tiklash so'rovi"
                  className="text-sm text-accent-600 hover:text-accent-500"
                >
                  {t.auth.forgotPassword}
                </a>
              </div>

              <button type="submit" disabled={loading} className="btn-accent w-full flex items-center justify-center gap-2">
                {loading ? <LoadingSpinner size="sm" className="border-white border-t-white/30" /> : null}
                {t.auth.loginBtn}
              </button>
            </form>

            <p className="text-center text-xs text-primary-400 mt-6">
              Hisob yo'qmi yoki parol unutildimi?{' '}
              <a href="mailto:odiljondata@gmail.com" className="text-accent-600 hover:text-accent-500 font-medium">
                Admin bilan bog'laning
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
