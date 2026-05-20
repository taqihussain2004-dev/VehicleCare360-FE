import { Calendar, Gauge, DollarSign, Wrench } from 'lucide-react';
import { ServiceRecord } from '../data/mockData';

interface ServiceHistoryCardProps {
  record: ServiceRecord;
}

export function ServiceHistoryCard({ record }: ServiceHistoryCardProps) {
  return (
    <div className="bg-blue-50/30 backdrop-blur-sm rounded-xl p-4 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2.5 flex-1">
          <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
            <Wrench className="w-4 h-4 transition-all group-hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 text-sm mb-0.5">{record.type}</h3>
            <p className="text-xs text-gray-600 mb-1.5">{record.description}</p>
            {record.notes && (
              <p className="text-xs text-gray-500 italic">Note: {record.notes}</p>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="font-semibold text-gray-900">${record.cost}</div>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-600 pt-3 border-t border-blue-100">
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 transition-all group-hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" />
          <span>{new Date(record.date).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5 transition-all group-hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" />
          <span>{record.mileage.toLocaleString()} mi</span>
        </div>
        <div className="text-xs text-gray-500 ml-auto truncate">
          {record.provider}
        </div>
      </div>
    </div>
  );
}