import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  color?: 'blue' | 'green' | 'orange' | 'red';
}

export function StatCard({ title, value, icon: Icon, subtitle, color = 'blue' }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
  };

  const hoverGlow = {
    blue: 'group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.7)]',
    green: 'group-hover:drop-shadow-[0_0_10px_rgba(34,197,94,0.7)]',
    orange: 'group-hover:drop-shadow-[0_0_10px_rgba(249,115,22,0.7)]',
    red: 'group-hover:drop-shadow-[0_0_10px_rgba(239,68,68,0.7)]',
  };

  return (
    <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-4 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-semibold text-gray-900 mb-0.5">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className={`w-5 h-5 transition-all ${hoverGlow[color]}`} />
        </div>
      </div>
    </div>
  );
}