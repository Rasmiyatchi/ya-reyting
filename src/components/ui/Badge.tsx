import type { SubmissionStatus } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const { t } = useLanguage();
  const map: Record<SubmissionStatus, string> = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
  };
  return <span className={map[status]}>{t.submissions.status[status]}</span>;
}
