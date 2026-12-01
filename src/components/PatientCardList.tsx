import { Check, Pencil, Plus, RotateCcw, Trash2, UserCheck } from 'lucide-react';
import { Patient } from '../constants/patientOptions';

interface PatientCardListProps {
  patients: Patient[];
  totalUnfilteredCount: number;
  isLoading: boolean;
  dischargingId: string | number | null;
  onEdit: (patient: Patient) => void;
  onDischarge: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
  onResetFilters: () => void;
  onAddPatient: () => void;
}

export function PatientCardList({
  patients,
  totalUnfilteredCount,
  isLoading,
  dischargingId,
  onEdit,
  onDischarge,
  onDelete,
  onResetFilters,
  onAddPatient,
}: PatientCardListProps) {
  if (isLoading) {
    return (
      <div className="lg:hidden space-y-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-5 w-40 bg-slate-200 rounded animate-pulse" />
              <div className="h-6 w-20 bg-slate-100 rounded animate-pulse" />
            </div>
            <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (patients.length === 0) {
    const isEmptyDirectory = totalUnfilteredCount === 0;
    return (
      <div className="lg:hidden flex flex-col items-center justify-center text-center bg-white border border-slate-200 rounded-xl px-5 py-12">
        <h3 className="text-base font-semibold text-slate-900">
          {isEmptyDirectory
            ? 'No patient admissions recorded'
            : 'No patients match the current filters'}
        </h3>
        <p className="mt-1.5 text-sm text-slate-500">
          {isEmptyDirectory
            ? 'Admit your first patient to start tracking ward assignments and discharge statuses.'
            : 'Try clearing or adjusting your search and dropdown filters.'}
        </p>
        <div className="mt-5">
          {isEmptyDirectory ? (
            <button
              type="button"
              onClick={onAddPatient}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add First Patient</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
      {patients.map((patient) => {
        const isAdmitted = patient.status === 'Admitted';
        const isDischarging = dischargingId === patient.id;

        return (
          <article
            key={patient.id}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-slate-900 truncate">
                    {patient.name}
                  </h3>
                  <div className="mt-1 flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">{patient.age} yrs</span>
                    <span aria-hidden="true">·</span>
                    <span>{patient.gender}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{patient.id}</span>
                  </div>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                    isAdmitted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {isAdmitted ? (
                    <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{patient.status}</span>
                </span>
              </div>

              <dl className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div>
                  <dt className="text-slate-500">Ward</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{patient.ward}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Department</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {patient.department}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Attending Doctor</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{patient.doctor}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Admission Date</dt>
                  <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-800">
                    {patient.admission_date}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
              {isAdmitted && (
                <button
                  type="button"
                  onClick={() => onDischarge(patient)}
                  disabled={isDischarging}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isDischarging ? 'Updating...' : 'Discharge'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onEdit(patient)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(patient)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
