import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus, Search, Pencil, Check, X, Key, ChevronDown } from 'lucide-react';
import { supabase, createUserAccount, adminUpdatePassword } from '../../lib/supabase';
import { useLanguage } from '../../hooks/useLanguage';
import { notify } from '../../lib/toast';
import { Modal } from '../../components/ui/Modal';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import type { Profile, UserRole } from '../../types';

// Inline tahrirlash uchun generic komponent
function InlineEdit({
  value, onSave, placeholder, className = '',
}: { value: string; onSave: (v: string) => Promise<void>; placeholder?: string; className?: string }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  const [loading, setLoading] = useState(false);
  async function save() {
    setLoading(true);
    await onSave(val.trim());
    setLoading(false);
    setEditing(false);
  }
  if (!editing) return (
    <button onClick={() => { setVal(value); setEditing(true); }}
      className={`group flex items-center gap-1.5 text-left hover:text-accent-600 ${className}`}>
      <span>{value || <span className="text-primary-300 italic">— belgilanmagan —</span>}</span>
      <Pencil size={12} className="opacity-0 group-hover:opacity-100 text-primary-400 flex-shrink-0" />
    </button>
  );
  return (
    <div className="flex items-center gap-1.5">
      <input value={val} onChange={e => setVal(e.target.value)} autoFocus
        className="input-field !py-1 !px-2 text-xs flex-1" placeholder={placeholder}
        onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false); }} />
      <button onClick={save} disabled={loading} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"><Check size={15} /></button>
      <button onClick={() => setEditing(false)} className="p-1 text-red-500 hover:bg-red-50 rounded"><X size={15} /></button>
    </div>
  );
}

export function UsersPage() {
  const { t } = useLanguage();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Yangi foydalanuvchi
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('leader');
  const [university, setUniversity] = useState('');
  const [position, setPosition] = useState('');
  const [creating, setCreating] = useState(false);

  // Parol yangilash modali
  const [pwdModal, setPwdModal] = useState<Profile | null>(null);
  const [newPwd, setNewPwd] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setProfiles(data as Profile[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  // Ism yangilash
  async function updateName(id: string, full_name: string) {
    const { error } = await supabase.from('profiles').update({ full_name }).eq('id', id);
    if (error) { notify.error(t.common.error); } else { notify.success('Ism yangilandi'); load(); }
  }

  // Rol yangilash
  async function updateRole(id: string, newRole: UserRole) {
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', id);
    if (error) notify.error(t.common.error);
    else { notify.success('Rol yangilandi'); load(); }
  }

  // Universitet yangilash
  async function updateUniversity(id: string, val: string) {
    const { error } = await supabase.from('profiles').update({ university: val || null }).eq('id', id);
    if (error) { notify.error(t.common.error); } else { notify.success('Universitet yangilandi'); load(); }
  }

  // Lavozim yangilash
  async function updatePosition(id: string, val: string) {
    const { error } = await supabase.from('profiles').update({ position: val || null }).eq('id', id);
    if (error) { notify.error(t.common.error); } else { notify.success('Lavozim yangilandi'); load(); }
  }

  // Parol yangilash
  async function handlePwdUpdate() {
    if (!pwdModal) return;
    if (newPwd.length < 6) { notify.error('Parol kamida 6 belgi bo\'lishi kerak'); return; }
    setPwdLoading(true);
    try {
      await adminUpdatePassword(pwdModal.id, newPwd);
      notify.success('Parol yangilandi!');
      setPwdModal(null); setNewPwd('');
    } catch (e: unknown) {
      notify.error(e instanceof Error ? e.message : 'Xatolik');
    } finally { setPwdLoading(false); }
  }

  // Yangi foydalanuvchi yaratish
  async function handleCreate() {
    if (!name.trim() || !email.trim() || !password.trim()) {
      notify.error('Ism, email va parol majburiy'); return;
    }
    if (password.length < 6) { notify.error('Parol kamida 6 belgidan iborat bo\'lishi kerak'); return; }
    if (role === 'leader' && !university.trim()) { notify.error('Lider uchun universitet nomini yozing'); return; }
    if (role === 'viewer' && !position.trim()) { notify.error('Tekshiruvchi uchun lavozim yozing'); return; }
    setCreating(true);
    try {
      const data = await createUserAccount({
        email: email.trim(), password: password.trim(),
        full_name: name.trim(), role,
        university: university.trim(), position: position.trim(),
      });
      // Trigger profil yaratishdan keyin rolni va university/position ni kafolatlaymiz
      if (data.user?.id) {
        await supabase.from('profiles').update({
          role, university: university.trim() || null, position: position.trim() || null, full_name: name.trim(),
        }).eq('id', data.user.id);
      }
      notify.success('Foydalanuvchi yaratildi! Endi kirib ishlay oladi.');
      setOpen(false);
      setName(''); setEmail(''); setPassword(''); setRole('leader'); setUniversity(''); setPosition('');
      setTimeout(load, 800);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Xatolik';
      notify.error(
        msg.toLowerCase().includes('invalid') ? 'Email manzil yaroqsiz' :
        msg.toLowerCase().includes('registered') || msg.toLowerCase().includes('exist') ? 'Bu email allaqachon ro\'yxatdan o\'tgan' :
        msg
      );
    } finally { setCreating(false); }
  }

  if (loading) return <PageLoader />;

  const filtered = profiles.filter(p =>
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (p.university ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (p.position ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const ROLES: { value: UserRole; label: string }[] = [
    { value: 'admin', label: t.roles.admin },
    { value: 'leader', label: t.roles.leader },
    { value: 'viewer', label: t.roles.viewer },
  ];

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-9" placeholder={t.common.search} />
        </div>
        <button onClick={() => setOpen(true)} className="btn-accent flex items-center gap-2">
          <Plus size={16} />Foydalanuvchi qo'shish
        </button>
      </div>

      <div className="card !p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-primary-50 border-b border-primary-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase w-56">Ism Familiya</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase">Universitet / Lavozim</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase w-36">Rol</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase w-24">Sana</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-primary-500 uppercase w-20">Parol</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-primary-50 hover:bg-primary-50/50">
                {/* Ism — inline edit */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-accent-100 rounded-full flex items-center justify-center text-xs font-bold text-accent-700 flex-shrink-0">
                      {p.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <InlineEdit
                      value={p.full_name}
                      onSave={v => updateName(p.id, v)}
                      placeholder="Ism Familiya"
                      className="font-medium text-primary-900"
                    />
                  </div>
                </td>

                {/* Universitet yoki Lavozim */}
                <td className="px-4 py-3 min-w-[200px]">
                  {p.role === 'viewer' ? (
                    <InlineEdit value={p.position ?? ''} onSave={v => updatePosition(p.id, v)} placeholder="Lavozim" className="text-primary-600" />
                  ) : p.role === 'leader' ? (
                    <InlineEdit value={p.university ?? ''} onSave={v => updateUniversity(p.id, v)} placeholder="Universitet" className="text-primary-600" />
                  ) : (
                    <span className="text-primary-400 text-xs italic">—</span>
                  )}
                </td>

                {/* Rol */}
                <td className="px-4 py-3">
                  <div className="relative">
                    <select value={p.role} onChange={e => updateRole(p.id, e.target.value as UserRole)}
                      className="input-field !py-1 !pl-2 !pr-6 !w-auto text-xs appearance-none cursor-pointer">
                      {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                    <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-primary-400 pointer-events-none" />
                  </div>
                </td>

                {/* Sana */}
                <td className="px-4 py-3 text-primary-400 text-xs whitespace-nowrap">
                  {format(new Date(p.created_at), 'dd.MM.yyyy')}
                </td>

                {/* Parol o'zgartirish */}
                <td className="px-4 py-3 text-right">
                  <button onClick={() => { setPwdModal(p); setNewPwd(''); }}
                    className="p-1.5 hover:bg-amber-50 hover:text-amber-600 rounded-lg text-primary-400 transition-colors" title="Parol o'zgartirish">
                    <Key size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Yangi foydalanuvchi yaratish modali */}
      <Modal open={open} onClose={() => setOpen(false)} title="Yangi foydalanuvchi yaratish">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-1.5">Ism Familiya *</label>
            <input value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder="Masalan: Aliyev Vali" />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-1.5">Email *</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" placeholder="leader@gmail.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-1.5">Parol *</label>
            <input type="text" value={password} onChange={e => setPassword(e.target.value)} className="input-field" placeholder="Kamida 6 belgi" />
            <p className="text-xs text-primary-400 mt-1">Bu parolni foydalanuvchiga bering — u shu parol bilan kiradi.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-1.5">Rol</label>
            <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="input-field">
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          {role === 'leader' && (
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Universitet *</label>
              <input value={university} onChange={e => setUniversity(e.target.value)} className="input-field" placeholder="To'liq universitet nomini yozing" />
            </div>
          )}
          {role === 'viewer' && (
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Lavozim *</label>
              <input value={position} onChange={e => setPosition(e.target.value)} className="input-field" placeholder="Masalan: Dekan, Prorektor..." />
            </div>
          )}
          <button onClick={handleCreate} disabled={creating} className="btn-accent w-full disabled:opacity-60 flex items-center justify-center gap-2">
            {creating ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Yaratilmoqda...</> : 'Yaratish'}
          </button>
        </div>
      </Modal>

      {/* Parol o'zgartirish modali */}
      <Modal open={!!pwdModal} onClose={() => setPwdModal(null)} title="Parol o'zgartirish" size="sm">
        {pwdModal && (
          <div className="space-y-4">
            <p className="text-sm text-primary-600">
              <span className="font-semibold text-primary-900">{pwdModal.full_name}</span> uchun yangi parol:
            </p>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Yangi parol *</label>
              <input type="text" value={newPwd} onChange={e => setNewPwd(e.target.value)}
                className="input-field" placeholder="Kamida 6 belgi"
                onKeyDown={e => { if (e.key === 'Enter') handlePwdUpdate(); }} />
            </div>
            <button onClick={handlePwdUpdate} disabled={pwdLoading} className="btn-accent w-full disabled:opacity-60 flex items-center justify-center gap-2">
              {pwdLoading ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saqlanmoqda...</> : '✓ Parolni saqlash'}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
