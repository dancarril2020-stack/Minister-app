// Dashboard list of families that need attention. Each one opens the screen where it can be handled.
import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from './Avatar';

export interface UrgentAttention {
  id: string;
  familyName: string;
  photoUrl?: string;
  reason: string;
  severity: 'high' | 'pending';
  link: string;
}

const severityLabels = { high: 'Urgente', pending: 'Pendiente' };

interface UrgentAttentionListProps {
  attentions: UrgentAttention[];
}

export function UrgentAttentionList({ attentions }: UrgentAttentionListProps) {
  if (attentions.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="text-sm font-bold tracking-wider uppercase text-[#595959] flex items-center gap-2 mb-3">
        <AlertCircle size={16} className="text-[#8B1C4B]" />
        Urgent Attentions ({attentions.length})
      </h2>
      <div className="flex flex-col gap-3">
        {attentions.map((item) => (
          <Link
            key={item.id}
            to={item.link}
            className="bg-white border border-[#E5E5E0] rounded-2xl shadow-sm p-4 flex items-start gap-3 hover:border-[#8B1C4B]/40 hover:shadow transition-all"
          >
            <Avatar
              name={item.familyName}
              photoUrl={item.photoUrl}
              className="w-10 h-10 text-sm tracking-wide bg-[#F8E9F0] text-[#8B1C4B]"
            />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start gap-2">
                <h4 className="font-serif font-bold text-[#002B49] text-base truncate">{item.familyName}</h4>
                <span
                  className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                    item.severity === 'high' ? 'bg-[#8B1C4B] text-white' : 'bg-[#F8E9F0] text-[#8B1C4B]'
                  }`}
                >
                  {severityLabels[item.severity]}
                </span>
              </div>
              <p className="text-sm text-[#595959] mt-1 leading-snug">{item.reason}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
