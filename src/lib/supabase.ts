import { createClient } from '@supabase/supabase-js';
import type { UserRole } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase environment variables are missing');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Admin yangi foydalanuvchini (email + parol) to'g'ridan-to'g'ri yaratadi.
 * Alohida, sessiyani saqlamaydigan klient ishlatiladi — shunda admin o'z
 * sessiyasidan chiqib qolmaydi. Trigger profilni (full_name, role, university)
 * avtomatik yaratadi, email esa avto-tasdiqlanadi (kira oladi).
 */
/** Admin boshqa foydalanuvchi parolini yangilaydi (RPC orqali) */
export async function adminUpdatePassword(userId: string, newPassword: string) {
  const { error } = await supabase.rpc('admin_update_user_password', {
    target_user_id: userId,
    new_password: newPassword,
  });
  if (error) throw error;
}

export async function createUserAccount(params: {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
  university: string;
  position?: string;
}) {
  const tmp = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await tmp.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      data: {
        full_name: params.full_name,
        role: params.role,
        university: params.university,
        position: params.position ?? '',
      },
    },
  });
  if (error) throw error;
  return data;
}
