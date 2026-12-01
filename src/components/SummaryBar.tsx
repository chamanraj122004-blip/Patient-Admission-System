import { BedDouble, CheckCircle2, Users } from 'lucide-react';

interface SummaryBarProps {
  total: number;
  admitted: number;
  discharged: number;
  isLoading: boolean;
}

export function SummaryBar({
  total,
  admitted,
  discharged,
  isLoading,
}: SummaryBarProps) {
  const cards = [
    {
      label: 'Total Patients',
      value: total,
      description: 'All registered admission records',
      icon: Users,
      iconClass: 'text-teal-700 bg-teal-50 border-teal-100',
    },
    {
      label: 'Currently Admitted',
      value: admitted,
      description: 'Active inpatient beds occupied',
      icon: BedDouble,
      iconClass: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Discharged',
      value: discharged,
      description: 'Completed inpatient stays',
      icon: CheckCircle2,
      iconClass: 'text-amber-700 bg-amber-50 border-amber-100',
    },
  ];

  return (
    <section aria-label="Patient census summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-600">{card.label}</p>
              {isLoading ? (
                <div className="mt-2 h-8 w-16 rounded-md bg-slate-100 animate-pulse" />
              ) : (
                <p className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
                  {card.value}
                </p>
              )}
              <p className="mt-1 text-xs text-slate-500">{card.description}</p>
            </div>
            <div
              className={`shrink-0 h-10 w-10 rounded-lg border flex items-center justify-center ${card.iconClass}`}
              aria-hidden="true"
            >
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
