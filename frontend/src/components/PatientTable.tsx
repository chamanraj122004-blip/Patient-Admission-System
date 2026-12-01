import { Check, Pencil, Plus, RotateCcw, Trash2, UserCheck } from 'lucide-react';
import { Patient } from '../constants/patientOptions';

interface PatientTableProps {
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

export function PatientTable({
  patients,
  totalUnfilteredCount,
  isLoading,
  dischargingId,
  onEdit,
  onDischarge,
  onDelete,
  onResetFilters,
  onAddPatient,
}: PatientTableProps) {
  if (isLoading) {
    return (
      <div className="hidden lg:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-slate-200">
          <div className="bg-slate-50 px-5 py-3.5 grid grid-cols-8 gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-4 bg-slate-200 rounded animate-pulse" />
            ))}
          </div>
          {Array.from({ length: 5 }).map((_, rowIdx) => (
            <div key={rowIdx} className="px-5 py-4 grid grid-cols-8 gap-4 items-center">
              {Array.from({ length: 8 }).map((__, colIdx) => (
                <div
                  key={colIdx}
                  className="h-4 bg-slate-100 rounded animate-pulse"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (patients.length === 0) {
    const isEmptyDirectory = totalUnfilteredCount === 0;
    return (
      <div className="hidden lg:flex flex-col items-center justify-center text-center bg-white border border-slate-200 rounded-xl px-6 py-16">
        <h3 className="text-base font-semibold text-slate-900">
          {isEmptyDirectory
            ? 'No patient admissions recorded'
            : 'No patients match the current filters'}
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md">
          {isEmptyDirectory
            ? 'Admit your first patient to begin tracking ward assignments, attending physicians, and discharge statuses.'
            : 'Try adjusting the search query, status tab, or ward, department, and doctor filters.'}
        </p>
        <div className="mt-5">
          {isEmptyDirectory ? (
            <button
              type="button"
              onClick={onAddPatient}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add First Patient</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
    <div className="hidden lg:block bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th scope="col" className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                Patient ID
              </th>
              <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                Patient Name
              </th>
              <th scope="col" className="py-3.5 px-3 text-right whitespace-nowrap">
                Age
              </th>
              <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                Gender
              </th>
              <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                Ward
              </th>
              <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                Department
              </th>
              <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                Attending Doctor
              </th>
              <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                Admission Date
              </th>
              <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                Status
              </th>
              <th scope="col" className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {patients.map((patient) => {
              const isAdmitted = patient.status === 'Admitted';
              const isDischarging = dischargingId === patient.id;

              return (
                <tr
                  key={patient.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {patient.id}
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                    {patient.name}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {patient.age}
                  </td>
                  <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                    {patient.gender}
                  </td>
                  <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                    {patient.ward}
                  </td>
                  <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                    {patient.department}
                  </td>
                  <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                    {patient.doctor}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                    {patient.admission_date}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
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
                  </td>
                  <td className="py-3 pl-3 pr-5 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      {isAdmitted && (
                        <button
                          type="button"
                          onClick={() => onDischarge(patient)}
                          disabled={isDischarging}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isDischarging ? 'Updating...' : 'Discharge'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEdit(patient)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(patient)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
