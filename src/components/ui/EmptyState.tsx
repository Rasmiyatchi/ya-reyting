import { InboxIcon } from 'lucide-react';

interface Props {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
        <InboxIcon size={28} className="text-primary-300" />
      </div>
      <h3 className="font-semibold text-primary-800 text-lg mb-2">{title}</h3>
      {description && <p className="text-sm text-primary-400 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
