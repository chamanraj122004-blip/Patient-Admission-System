import { AlertCircle, CheckCircle2, Plus, Stethoscope, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createPatient,
  deletePatient,
  dischargePatient,
  getPatients,
  updatePatient,
} from './api/patientService';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FilterToolbar } from './components/FilterToolbar';
import { PatientCardList } from './components/PatientCardList';
import { PatientFormModal } from './components/PatientFormModal';
import { PatientTable } from './components/PatientTable';
import { SummaryBar } from './components/SummaryBar';
import {
  Patient,
  PatientFilters,
  StatusFilterTab,
} from './constants/patientOptions';

const INITIAL_FILTERS: PatientFilters = {
  search: '',
  ward: '',
  department: '',
  doctor: '',
};

export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [allPatientsSummary, setAllPatientsSummary] = useState({
    total: 0,
    admitted: 0,
    discharged: 0,
  });

  const [filters, setFilters] = useState<PatientFilters>(INITIAL_FILTERS);
  const [statusTab, setStatusTab] = useState<StatusFilterTab>('All');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [formModalState, setFormModalState] = useState<{
    isOpen: boolean;
    mode: 'add' | 'edit';
    patient: Patient | null;
  }>({
    isOpen: false,
    mode: 'add',
    patient: null,
  });
  const [modalApiError, setModalApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [dischargingId, setDischargingId] = useState<string | number | null>(
    null,
  );

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const loadPatientsAndSummary = useCallback(
    async (activeFilters: PatientFilters, syncSummary: boolean) => {
      setIsLoading(true);
      setErrorBanner(null);

      try {
        const hasFilterParams =
          activeFilters.search.trim() !== '' ||
          activeFilters.ward !== '' ||
          activeFilters.department !== '' ||
          activeFilters.doctor !== '';

        const filteredList = await getPatients(activeFilters);
        setPatients(filteredList);

        if (!hasFilterParams) {
          const admitted = filteredList.filter(
            (p) => p.status === 'Admitted',
          ).length;
          const discharged = filteredList.filter(
            (p) => p.status === 'Discharged',
          ).length;
          setAllPatientsSummary({
            total: filteredList.length,
            admitted,
            discharged,
          });
        } else if (syncSummary) {
          const fullList = await getPatients({});
          const admitted = fullList.filter(
            (p) => p.status === 'Admitted',
          ).length;
          const discharged = fullList.filter(
            (p) => p.status === 'Discharged',
          ).length;
          setAllPatientsSummary({
            total: fullList.length,
            admitted,
            discharged,
          });
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load patient records. Please try again.';
        setErrorBanner(message);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadPatientsAndSummary(filters, true);
  }, [filters, loadPatientsAndSummary]);

  const tabCounts = useMemo(() => {
    const admitted = patients.filter((p) => p.status === 'Admitted').length;
    const discharged = patients.filter((p) => p.status === 'Discharged').length;
    return {
      all: patients.length,
      admitted,
      discharged,
    };
  }, [patients]);

  const displayedPatients = useMemo(() => {
    if (statusTab === 'All') return patients;
    return patients.filter((patient) => patient.status === statusTab);
  }, [patients, statusTab]);

  const handleFilterChange = (key: keyof PatientFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setStatusTab('All');
  };

  const openAddModal = () => {
    setModalApiError(null);
    setFormModalState({
      isOpen: true,
      mode: 'add',
      patient: null,
    });
  };

  const openEditModal = (patient: Patient) => {
    setModalApiError(null);
    setFormModalState({
      isOpen: true,
      mode: 'edit',
      patient,
    });
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setFormModalState((prev) => ({ ...prev, isOpen: false }));
    setModalApiError(null);
  };

  const handleFormSubmit = async (payload: {
    name: string;
    age: number;
    gender: Patient['gender'];
    ward: Patient['ward'];
    department: Patient['department'];
    doctor: Patient['doctor'];
    admission_date: string;
    status: Patient['status'];
  }) => {
    setIsSubmitting(true);
    setModalApiError(null);
    setErrorBanner(null);

    try {
      if (formModalState.mode === 'add') {
        await createPatient(payload);
        setFormModalState((prev) => ({ ...prev, isOpen: false }));
        await loadPatientsAndSummary(filters, true);
        showToast(`${payload.name} admitted successfully.`);
      } else if (formModalState.patient) {
        await updatePatient(formModalState.patient.id, payload);
        setFormModalState((prev) => ({ ...prev, isOpen: false }));
        await loadPatientsAndSummary(filters, true);
        showToast(`${payload.name}'s record updated.`);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to save patient record.';
      setModalApiError(message);
      setErrorBanner(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDischarge = async (patient: Patient) => {
    if (patient.status === 'Discharged') return;
    setDischargingId(patient.id);
    setErrorBanner(null);

    try {
      await dischargePatient(patient.id);
      await loadPatientsAndSummary(filters, true);
      showToast(`${patient.name} marked as Discharged.`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to discharge patient.';
      setErrorBanner(message);
    } finally {
      setDischargingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!patientToDelete) return;
    setIsDeleting(true);
    setErrorBanner(null);

    const deletedName = patientToDelete.name;
    try {
      await deletePatient(patientToDelete.id);
      setPatientToDelete(null);
      await loadPatientsAndSummary(filters, true);
      showToast(`${deletedName} deleted from records.`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to delete patient record.';
      setErrorBanner(message);
      setPatientToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Stethoscope className="w-5 h-5" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
              Patient Admission System
            </h1>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Patient</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {errorBanner && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 p-4 bg-red-50 border border-red-200 text-red-900 rounded-xl"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm">
                <p className="font-semibold">Unable to complete request</p>
                <p className="mt-0.5 text-red-800">{errorBanner}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              aria-label="Dismiss error message"
              className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-md transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <SummaryBar
          total={allPatientsSummary.total}
          admitted={allPatientsSummary.admitted}
          discharged={allPatientsSummary.discharged}
          isLoading={isLoading}
        />

        <FilterToolbar
          filters={filters}
          statusTab={statusTab}
          counts={tabCounts}
          onStatusTabChange={setStatusTab}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />

        <section aria-label="Patient directory" className="space-y-3">
          <div className="flex items-center justify-between gap-4 px-0.5">
            <h2 className="text-sm font-semibold text-slate-700">
              Patient Directory
            </h2>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Showing {displayedPatients.length} of {allPatientsSummary.total} records
            </p>
          </div>

          <PatientTable
            patients={displayedPatients}
            totalUnfilteredCount={allPatientsSummary.total}
            isLoading={isLoading}
            dischargingId={dischargingId}
            onEdit={openEditModal}
            onDischarge={handleDischarge}
            onDelete={setPatientToDelete}
            onResetFilters={handleResetFilters}
            onAddPatient={openAddModal}
          />

          <PatientCardList
            patients={displayedPatients}
            totalUnfilteredCount={allPatientsSummary.total}
            isLoading={isLoading}
            dischargingId={dischargingId}
            onEdit={openEditModal}
            onDischarge={handleDischarge}
            onDelete={setPatientToDelete}
            onResetFilters={handleResetFilters}
            onAddPatient={openAddModal}
          />
        </section>
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white text-sm font-medium rounded-xl shadow-lg border border-slate-800"
        >
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="ml-1 p-0.5 text-slate-400 hover:text-white rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <PatientFormModal
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        initialPatient={formModalState.patient}
        isSubmitting={isSubmitting}
        apiError={modalApiError}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmModal
        patient={patientToDelete}
        isDeleting={isDeleting}
        onCancel={() => {
          if (!isDeleting) setPatientToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
