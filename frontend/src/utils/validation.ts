import {
  DEPARTMENTS,
  DOCTORS,
  GENDERS,
  PatientFormValues,
  STATUSES,
  WARDS,
} from '../constants/patientOptions';

export type PatientFormErrors = Partial<Record<keyof PatientFormValues, string>>;

const NAME_REGEX = /^[A-Za-z\s]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateField(
  field: keyof PatientFormValues,
  value: string,
): string | undefined {
  switch (field) {
    case 'name': {
      const trimmed = value.trim();
      if (!trimmed) {
        return 'Patient name is required.';
      }
      if (!NAME_REGEX.test(value)) {
        return 'Name must contain letters and spaces only.';
      }
      return undefined;
    }
    case 'age': {
      const trimmed = value.trim();
      if (!trimmed) {
        return 'Age is required.';
      }
      if (!/^\d+$/.test(trimmed)) {
        return 'Age must be a whole number between 0 and 120.';
      }
      const parsed = Number(trimmed);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 120) {
        return 'Age must be an integer between 0 and 120.';
      }
      return undefined;
    }
    case 'gender': {
      if (!GENDERS.includes(value as (typeof GENDERS)[number])) {
        return 'Please select a valid gender.';
      }
      return undefined;
    }
    case 'ward': {
      if (!WARDS.includes(value as (typeof WARDS)[number])) {
        return 'Please select a ward.';
      }
      return undefined;
    }
    case 'department': {
      if (!DEPARTMENTS.includes(value as (typeof DEPARTMENTS)[number])) {
        return 'Please select a department.';
      }
      return undefined;
    }
    case 'doctor': {
      if (!DOCTORS.includes(value as (typeof DOCTORS)[number])) {
        return 'Please select an attending doctor.';
      }
      return undefined;
    }
    case 'admission_date': {
      if (!value) {
        return 'Admission date is required.';
      }
      if (!DATE_REGEX.test(value)) {
        return 'Enter a valid date in YYYY-MM-DD format.';
      }
      const [y, m, d] = value.split('-').map(Number);
      const parsedDate = new Date(y, m - 1, d);
      if (
        parsedDate.getFullYear() !== y ||
        parsedDate.getMonth() !== m - 1 ||
        parsedDate.getDate() !== d
      ) {
        return 'Enter a valid calendar date.';
      }
      const todayISO = getTodayLocalISO();
      if (value > todayISO) {
        return 'Admission date cannot be in the future.';
      }
      return undefined;
    }
    case 'status': {
      if (!STATUSES.includes(value as (typeof STATUSES)[number])) {
        return 'Please select a valid status.';
      }
      return undefined;
    }
    default:
      return undefined;
  }
}

export function validatePatientForm(values: PatientFormValues): PatientFormErrors {
  const errors: PatientFormErrors = {};
  const fields: Array<keyof PatientFormValues> = [
    'name',
    'age',
    'gender',
    'ward',
    'department',
    'doctor',
    'admission_date',
    'status',
  ];

  for (const field of fields) {
    const error = validateField(field, values[field]);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}

export function isPatientFormValid(values: PatientFormValues): boolean {
  return Object.keys(validatePatientForm(values)).length === 0;
}
