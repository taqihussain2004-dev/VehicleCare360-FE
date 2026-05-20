import { Calendar, Gauge, AlertCircle, CheckCircle } from 'lucide-react';
import { MaintenanceItem } from '../data/mockData';

interface MaintenanceCardProps {
  item: MaintenanceItem;
  onClick?: () => void;
}

export function MaintenanceCard({ item, onClick }: MaintenanceCardProps) {
  const priorityColors = {
    high: 'border-red-200 bg-red-50',
    medium: 'border-orange-200 bg-orange-50',
    low: 'border-blue-200 bg-blue-50',
  };

  const priorityBadgeColors = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-orange-100 text-orange-700',
    low: 'bg-blue-100 text-blue-700',
  };

  const priorityIcons = {
    high: AlertCircle,
    medium: AlertCircle,
    low: CheckCircle,
  };

  const Icon = priorityIcons[item.priority];

  return (
    <div
      className={`bg-blue-50/30 backdrop-blur-sm rounded-xl p-4 border-l-4 border ${priorityColors[item.priority]} hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer group`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2.5 flex-1">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${priorityBadgeColors[item.priority]}`}>
            <Icon className="w-4 h-4 transition-all group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 text-sm mb-0.5">{item.type}</h3>
            <p className="text-xs text-gray-600">{item.description}</p>
          </div>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityBadgeColors[item.priority]}`}>
          {item.priority}
        </span>
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-600">
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 transition-all group-hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" />
          <span>{new Date(item.dueDate).toLocaleDateString()}</span>
        </div>
        {item.dueMileage && (
          <div className="flex items-center gap-1">
            <Gauge className="w-3.5 h-3.5 transition-all group-hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" />
            <span>{item.dueMileage.toLocaleString()} mi</span>
          </div>
        )}
        {item.cost && item.cost > 0 && (
          <div className="ml-auto font-medium text-gray-900">
            ${item.cost}
          </div>
        )}
      </div>
    </div>
  );
}