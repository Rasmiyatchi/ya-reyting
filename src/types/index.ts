export type UserRole = 'admin' | 'leader' | 'viewer';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface Profile {
  id: string;
  full_name: string;
  university: string | null;
  position: string | null;   // tekshiruvchi (viewer) uchun lavozim
  role: UserRole;
  created_at: string;
}

export interface Indicator {
  id: number;
  name_uz: string;
  name_ru: string;
  category_uz: string;
  category_ru: string;
  max_score: number;
  sort_order: number;
}

export interface Submission {
  id: string;
  user_id: string;
  indicator_id: number;
  description: string;
  file_url: string | null;
  file_name: string | null;
  status: SubmissionStatus;
  admin_score: number;
  admin_comment: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  profile?: Profile;
  indicator?: Indicator;
}

export interface RatingEntry {
  profile: Profile;
  total_score: number;
  approved_count: number;
  pending_count: number;
  rank: number;
}
