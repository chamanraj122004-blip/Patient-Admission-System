import { RotateCcw, Search, X } from 'lucide-react';
import {
  DEPARTMENTS,
  DOCTORS,
  PatientFilters,
  StatusFilterTab,
  WARDS,
} from '../constants/patientOptions';

interface FilterToolbarProps {
  filters: PatientFilters;
  statusTab: StatusFilterTab;
  counts: {
    all: number;
    admitted: number;
    discharged: number;
  };
  onStatusTabChange: (tab: StatusFilterTab) => void;
  onFilterChange: (key: keyof PatientFilters, value: string) => void;
  onResetFilters: () => void;
}

export function FilterToolbar({
  filters,
  statusTab,
  counts,
  onStatusTabChange,
  onFilterChange,
  onResetFilters,
}: FilterToolbarProps) {
  const hasActiveFilters =
    statusTab !== 'All' ||
    filters.search.trim() !== '' ||
    filters.ward !== '' ||
    filters.department !== '' ||
    filters.doctor !== '';

  const tabs: Array<{ id: StatusFilterTab; label: string; count: number }> = [
    { id: 'All', label: 'All Patients', count: counts.all },
    { id: 'Admitted', label: 'Admitted', count: counts.admitted },
    { id: 'Discharged', label: 'Discharged', count: counts.discharged },
  ];

  return (
    <section
      aria-label="Filter and search patients"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Patient status filter"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start max-w-full overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active = statusTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStatusTabChange(tab.id)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  active
                    ? 'bg-white text-teal-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono tabular-nums text-xs ${
                    active ? 'text-teal-700' : 'text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          disabled={!hasActiveFilters}
          className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 self-start md:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
            hasActiveFilters
              ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset Filters</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <label htmlFor="patient-search" className="sr-only">
            Search patients by name
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="patient-search"
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            placeholder="Search by patient name..."
            className="w-full pl-9 pr-9 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onFilterChange('search', '')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div>
          <label htmlFor="filter-ward" className="sr-only">
            Filter by Ward
          </label>
          <select
            id="filter-ward"
            value={filters.ward}
            onChange={(e) => onFilterChange('ward', e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="">All Wards</option>
            {WARDS.map((ward) => (
              <option key={ward} value={ward}>
                {ward}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-department" className="sr-only">
            Filter by Department
          </label>
          <select
            id="filter-department"
            value={filters.department}
            onChange={(e) => onFilterChange('department', e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-doctor" className="sr-only">
            Filter by Doctor
          </label>
          <select
            id="filter-doctor"
            value={filters.doctor}
            onChange={(e) => onFilterChange('doctor', e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="">All Doctors</option>
            {DOCTORS.map((doctor) => (
              <option key={doctor} value={doctor}>
                {doctor}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
