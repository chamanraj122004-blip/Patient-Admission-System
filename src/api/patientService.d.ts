import type { Patient, PatientFilters, PatientStatus } from '../constants/patientOptions';

export const USE_MOCK_DATA: boolean;
export const API_BASE_URL: string;

export type PatientPayload = Omit<Patient, 'id' | 'status'> & {
  status?: PatientStatus;
};

export function getPatients(filters?: Partial<PatientFilters>): Promise<Patient[]>;
export function createPatient(patientData: PatientPayload): Promise<Patient>;
export function updatePatient(
  id: string | number,
  patientData: PatientPayload,
): Promise<Patient>;
export function dischargePatient(id: string | number): Promise<Patient>;
export function deletePatient(
  id: string | number,
): Promise<{ deleted: boolean; id: string | number }>;
