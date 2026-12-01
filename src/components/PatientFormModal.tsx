import { AlertCircle, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  DEPARTMENTS,
  DOCTORS,
  GENDERS,
  Patient,
  PatientFormValues,
  STATUSES,
  WARDS,
} from '../constants/patientOptions';
import {
  getTodayLocalISO,
  isPatientFormValid,
  PatientFormErrors,
  validatePatientForm,
} from '../utils/validation';

interface PatientFormModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit';
  initialPatient: Patient | null;
  isSubmitting: boolean;
  apiError: string | null;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    age: number;
    gender: Patient['gender'];
    ward: Patient['ward'];
    department: Patient['department'];
    doctor: Patient['doctor'];
    admission_date: string;
    status: Patient['status'];
  }) => Promise<void>;
}

function getInitialValues(
  mode: 'add' | 'edit',
  patient: Patient | null,
): PatientFormValues {
  if (mode === 'edit' && patient) {
    return {
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      ward: patient.ward,
      department: patient.department,
      doctor: patient.doctor,
      admission_date: patient.admission_date,
      status: patient.status,
    };
  }
  return {
    name: '',
    age: '',
    gender: '',
    ward: '',
    department: '',
    doctor: '',
    admission_date: getTodayLocalISO(),
    status: 'Admitted',
  };
}

export function PatientFormModal({
  isOpen,
  mode,
  initialPatient,
  isSubmitting,
  apiError,
  onClose,
  onSubmit,
}: PatientFormModalProps) {
  const [values, setValues] = useState<PatientFormValues>(() =>
    getInitialValues(mode, initialPatient),
  );
  const [touched, setTouched] = useState<
    Partial<Record<keyof PatientFormValues, boolean>>
  >({});

  const todayISO = getTodayLocalISO();

  useEffect(() => {
    if (isOpen) {
      setValues(getInitialValues(mode, initialPatient));
      setTouched({});
    }
  }, [isOpen, mode, initialPatient]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const errors: PatientFormErrors = useMemo(
    () => validatePatientForm(values),
    [values],
  );
  const formValid = useMemo(() => isPatientFormValid(values), [values]);

  if (!isOpen) return null;

  const handleFieldChange = (
    field: keyof PatientFormValues,
    value: string,
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field: keyof PatientFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({
      name: true,
      age: true,
      gender: true,
      ward: true,
      department: true,
      doctor: true,
      admission_date: true,
      status: true,
    });

    if (!formValid || isSubmitting) return;

    await onSubmit({
      name: values.name.trim(),
      age: Number(values.age.trim()),
      gender: values.gender as Patient['gender'],
      ward: values.ward as Patient['ward'],
      department: values.department as Patient['department'],
      doctor: values.doctor as Patient['doctor'],
      admission_date: values.admission_date,
      status: values.status,
    });
  };

  const fieldError = (field: keyof PatientFormValues) =>
    touched[field] ? errors[field] : undefined;

  const inputBaseClass = (hasError: boolean) =>
    `w-full px-3 py-2 text-sm bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
        : 'border-slate-300 focus:border-teal-600 focus:ring-teal-600/20'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="patient-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {mode === 'add' ? 'Admit New Patient' : 'Edit Patient Record'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {mode === 'add'
                ? 'Enter patient demographics and initial clinical assignment.'
                : `Updating record ${initialPatient?.id ?? ''}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-4">
            {apiError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{apiError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="patient-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Patient Name <span className="text-red-600">*</span>
              </label>
              <input
                id="patient-name"
                type="text"
                value={values.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                placeholder="e.g., Ananya Chatterjee"
                aria-invalid={Boolean(fieldError('name'))}
                className={inputBaseClass(Boolean(fieldError('name')))}
              />
              {fieldError('name') && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {fieldError('name')}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="patient-age"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Age (0–120) <span className="text-red-600">*</span>
                </label>
                <input
                  id="patient-age"
                  type="text"
                  inputMode="numeric"
                  value={values.age}
                  onChange={(e) => handleFieldChange('age', e.target.value)}
                  onBlur={() => handleBlur('age')}
                  placeholder="e.g., 42"
                  aria-invalid={Boolean(fieldError('age'))}
                  className={`${inputBaseClass(Boolean(fieldError('age')))} font-mono tabular-nums`}
                />
                {fieldError('age') && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {fieldError('age')}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="patient-gender"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Gender <span className="text-red-600">*</span>
                </label>
                <select
                  id="patient-gender"
                  value={values.gender}
                  onChange={(e) => handleFieldChange('gender', e.target.value)}
                  onBlur={() => handleBlur('gender')}
                  aria-invalid={Boolean(fieldError('gender'))}
                  className={inputBaseClass(Boolean(fieldError('gender')))}
                >
                  <option value="">Select gender</option>
                  {GENDERS.map((gender) => (
                    <option key={gender} value={gender}>
                      {gender}
                    </option>
                  ))}
                </select>
                {fieldError('gender') && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {fieldError('gender')}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="patient-ward"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Ward <span className="text-red-600">*</span>
                </label>
                <select
                  id="patient-ward"
                  value={values.ward}
                  onChange={(e) => handleFieldChange('ward', e.target.value)}
                  onBlur={() => handleBlur('ward')}
                  aria-invalid={Boolean(fieldError('ward'))}
                  className={inputBaseClass(Boolean(fieldError('ward')))}
                >
                  <option value="">Select ward</option>
                  {WARDS.map((ward) => (
                    <option key={ward} value={ward}>
                      {ward}
                    </option>
                  ))}
                </select>
                {fieldError('ward') && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {fieldError('ward')}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="patient-department"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Department <span className="text-red-600">*</span>
                </label>
                <select
                  id="patient-department"
                  value={values.department}
                  onChange={(e) => handleFieldChange('department', e.target.value)}
                  onBlur={() => handleBlur('department')}
                  aria-invalid={Boolean(fieldError('department'))}
                  className={inputBaseClass(Boolean(fieldError('department')))}
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {fieldError('department') && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {fieldError('department')}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="patient-doctor"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Attending Doctor <span className="text-red-600">*</span>
                </label>
                <select
                  id="patient-doctor"
                  value={values.doctor}
                  onChange={(e) => handleFieldChange('doctor', e.target.value)}
                  onBlur={() => handleBlur('doctor')}
                  aria-invalid={Boolean(fieldError('doctor'))}
                  className={inputBaseClass(Boolean(fieldError('doctor')))}
                >
                  <option value="">Select doctor</option>
                  {DOCTORS.map((doc) => (
                    <option key={doc} value={doc}>
                      {doc}
                    </option>
                  ))}
                </select>
                {fieldError('doctor') && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {fieldError('doctor')}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="patient-admission-date"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Admission Date <span className="text-red-600">*</span>
                </label>
                <input
                  id="patient-admission-date"
                  type="date"
                  max={todayISO}
                  value={values.admission_date}
                  onChange={(e) =>
                    handleFieldChange('admission_date', e.target.value)
                  }
                  onBlur={() => handleBlur('admission_date')}
                  aria-invalid={Boolean(fieldError('admission_date'))}
                  className={`${inputBaseClass(
                    Boolean(fieldError('admission_date')),
                  )} font-mono tabular-nums`}
                />
                {fieldError('admission_date') && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {fieldError('admission_date')}
                  </p>
                )}
              </div>
            </div>

            {mode === 'edit' && (
              <div>
                <label
                  htmlFor="patient-status"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Admission Status <span className="text-red-600">*</span>
                </label>
                <select
                  id="patient-status"
                  value={values.status}
                  onChange={(e) => handleFieldChange('status', e.target.value)}
                  onBlur={() => handleBlur('status')}
                  aria-invalid={Boolean(fieldError('status'))}
                  className={inputBaseClass(Boolean(fieldError('status')))}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                {fieldError('status') && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {fieldError('status')}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!formValid || isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? mode === 'add'
                  ? 'Admitting...'
                  : 'Saving...'
                : mode === 'add'
                  ? 'Admit Patient'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
