export const GENDERS = ['Male', 'Female', 'Other'] as const;

export const WARDS = [
  'General Ward',
  'ICU',
  'Emergency',
  'Pediatric',
  'Maternity',
  'Surgical',
] as const;

export const DEPARTMENTS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'General Medicine',
  'Pediatrics',
  'Oncology',
] as const;

export const DOCTORS = [
  'Dr. Aarav Sharma',
  'Dr. Priya Nair',
  'Dr. Rohan Kulkarni',
  'Dr. Sneha Reddy',
  'Dr. Vikram Joshi',
] as const;

export const STATUSES = ['Admitted', 'Discharged'] as const;

export type Gender = (typeof GENDERS)[number];
export type Ward = (typeof WARDS)[number];
export type Department = (typeof DEPARTMENTS)[number];
export type Doctor = (typeof DOCTORS)[number];
export type PatientStatus = (typeof STATUSES)[number];

export interface Patient {
  id: string | number;
  name: string;
  age: number;
  gender: Gender;
  ward: Ward;
  department: Department;
  doctor: Doctor;
  admission_date: string;
  status: PatientStatus;
}

export interface PatientFormValues {
  name: string;
  age: string;
  gender: string;
  ward: string;
  department: string;
  doctor: string;
  admission_date: string;
  status: PatientStatus;
}

export interface PatientFilters {
  search: string;
  ward: string;
  department: string;
  doctor: string;
}

export type StatusFilterTab = 'All' | PatientStatus;
