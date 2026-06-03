import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useIndicators } from '../../hooks/useIndicators';
import { useSubmitWork } from '../../hooks/useSubmissions';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { notify } from '../../lib/toast';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import type { Indicator } from '../../types';

const CATEGORIES_UZ = ["O'quv-uslubiy", 'Ilmiy-tadqiqot', 'Xalqaro hamkorlik', "Ma'naviy makon"];
const CATEGORIES_RU = ['Учебно-методический', 'Научно-исследовательский', 'Международное сотрудничество', 'Духовно-просветительский'];
const CAT_COLORS = ['bg-blue-50 border-blue-200', 'bg-purple-50 border-purple-200', 'bg-amber-50 border-amber-200', 'bg-emerald-50 border-emerald-200'];
const CAT_COLORS_ACTIVE = ['!bg-blue-100 !border-blue-500', '!bg-purple-100 !border-purple-500', '!bg-amber-100 !border-amber-500', '!bg-emerald-100 !border-emerald-500'];

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_MB = 10;

export function SubmitWorkPage() {
  const { data: indicators } = useIndicators();
  const { mutateAsync: submitWork } = useSubmitWork();
  const { profile } = useAuth();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [catIdx, setCatIdx] = useState<number | null>(null);
  const [indicator, setIndicator] = useState<Indicator | null>(null);
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [descError, setDescError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const catIndicators = catIdx !== null
    ? (indicators?.filter(i => i.category_uz === CATEGORIES_UZ[catIdx]) ?? [])
    : [];

  function handleFile(f: File) {
    setFileError('');
    if (!ALLOWED_TYPES.includes(f.type)) { setFileError("Faqat PDF, JPG, PNG, DOCX ruxsat etiladi"); return; }
    if (f.size > MAX_MB * 1024 * 1024) { setFileError(`Maksimal hajm ${MAX_MB}MB`); return; }
    setFile(f);
  }

  async function handleSubmit() {
    if (!description.trim() || description.length < 20) {
      setDescError("Kamida 20 ta belgi kiriting");
      return;
    }
    setDescError('');
    setLoading(true);
    try {
      await submitWork({
        user_id: profile!.id,
        indicator_id: indicator!.id,
        description: description.trim(),
        file: file ?? undefined,
      });
      notify.success("Ish muvaffaqiyatli yuborildi!");
      navigate('/my-submissions');
    } catch {
      notify.error(t.common.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Stepper */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${step >= s ? 'bg-accent-500 text-white' : 'bg-primary-100 text-primary-400'}`}>{s}</div>
            {s < 3 && <div className={`h-0.5 flex-1 ${step > s ? 'bg-accent-500' : 'bg-primary-100'}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Category */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-primary-900 mb-4">1. Kategoriya tanlang</h2>
          {CATEGORIES_UZ.map((cat, i) => {
            const count = indicators?.filter(ind => ind.category_uz === cat).length ?? 0;
            const maxScore = indicators?.filter(ind => ind.category_uz === cat).reduce((s, x) => s + Number(x.max_score), 0) ?? 0;
            return (
              <button key={i} onClick={() => { setCatIdx(i); setStep(2); }}
                className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${CAT_COLORS[i]} hover:${CAT_COLORS_ACTIVE[i]} card-hover`}>
                <div className="font-semibold text-primary-900 mb-1">{lang === 'uz' ? cat : CATEGORIES_RU[i]}</div>
                <div className="text-sm text-primary-500">{count} ta indikator · max {maxScore} ball</div>
              </button>
            );
          })}
        </div>
      )}

      {/* Step 2: Indicator */}
      {step === 2 && (
        <div className="space-y-3">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => { setStep(1); setCatIdx(null); }} className="p-2 hover:bg-primary-50 rounded-xl">
              <ChevronLeft size={20} className="text-primary-600" />
            </button>
            <h2 className="text-xl font-bold text-primary-900">2. Indikator tanlang</h2>
          </div>
          {catIndicators.map(ind => (
            <button key={ind.id} onClick={() => { setIndicator(ind); setStep(3); }}
              className={`w-full text-left p-4 rounded-2xl border-2 border-primary-200 hover:border-accent-400 hover:bg-accent-50/30 transition-all bg-white shadow-card`}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="font-semibold text-primary-900 text-sm">
                    {lang === 'uz' ? ind.name_uz : ind.name_ru}
                  </div>
                </div>
                <div className="text-xs font-bold text-accent-600 bg-accent-50 px-2 py-1 rounded-lg ml-3">
                  max {ind.max_score}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 3: Form */}
      {step === 3 && indicator && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setStep(2)} className="p-2 hover:bg-primary-50 rounded-xl">
              <ChevronLeft size={20} className="text-primary-600" />
            </button>
            <h2 className="text-xl font-bold text-primary-900">3. Ma'lumot kiriting</h2>
          </div>

          <div className="card mb-4 border-l-4 border-l-accent-500">
            <div className="text-sm font-semibold text-primary-900">{lang === 'uz' ? indicator.name_uz : indicator.name_ru}</div>
            <div className="text-xs text-primary-400 mt-1">Max ball: {indicator.max_score}</div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">{t.submissions.description} *</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)}
                rows={5} className="input-field resize-none"
                placeholder={t.submissions.descriptionPlaceholder} />
              {descError && <p className="text-xs text-red-500 mt-1">{descError}</p>}
              <p className="text-xs text-primary-400 mt-1">{description.length}/20 belgi (minimum)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">{t.submissions.uploadFile}</label>
              <div
                onClick={() => fileRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                className="border-2 border-dashed border-primary-200 hover:border-accent-400 rounded-2xl p-8 text-center cursor-pointer transition-all hover:bg-accent-50/20">
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <CheckCircle size={20} className="text-accent-500" />
                    <span className="text-sm font-medium text-primary-800">{file.name}</span>
                    <button onClick={e => { e.stopPropagation(); setFile(null); }}
                      className="p-1 hover:bg-red-50 rounded-lg">
                      <X size={14} className="text-red-400" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload size={28} className="text-primary-300 mx-auto mb-2" />
                    <p className="text-sm text-primary-600">Faylni shu yerga tashlang yoki bosing</p>
                    <p className="text-xs text-primary-400 mt-1">{t.submissions.fileHelp}</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.docx"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
              {fileError && <p className="text-xs text-red-500 mt-1">{fileError}</p>}
            </div>

            <div className="flex gap-3">
              <button onClick={() => navigate('/dashboard')} className="btn-ghost flex-1">{t.submissions.cancel}</button>
              <button onClick={handleSubmit} disabled={loading} className="btn-accent flex-1 flex items-center justify-center gap-2">
                {loading && <LoadingSpinner size="sm" className="border-white border-t-white/30" />}
                <ChevronRight size={16} />
                {t.submissions.submit}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
