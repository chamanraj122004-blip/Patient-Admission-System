// Toggle this flag to false when connecting to the Python Flask REST API.
export const USE_MOCK_DATA = true;

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const STORAGE_KEY = 'patient_admission_system_records_v1';

const INITIAL_MOCK_PATIENTS = [
  {
    id: 'PAT-1001',
    name: 'Rajeshwari Iyer',
    age: 58,
    gender: 'Female',
    ward: 'ICU',
    department: 'Cardiology',
    doctor: 'Dr. Aarav Sharma',
    admission_date: '2026-11-26',
    status: 'Admitted',
  },
  {
    id: 'PAT-1002',
    name: 'Siddharth Deshmukh',
    age: 34,
    gender: 'Male',
    ward: 'Surgical',
    department: 'Orthopedics',
    doctor: 'Dr. Rohan Kulkarni',
    admission_date: '2026-11-28',
    status: 'Admitted',
  },
  {
    id: 'PAT-1003',
    name: 'Ananya Chatterjee',
    age: 29,
    gender: 'Female',
    ward: 'Maternity',
    department: 'General Medicine',
    doctor: 'Dr. Priya Nair',
    admission_date: '2026-11-22',
    status: 'Discharged',
  },
  {
    id: 'PAT-1004',
    name: 'Kabir Malhotra',
    age: 7,
    gender: 'Male',
    ward: 'Pediatric',
    department: 'Pediatrics',
    doctor: 'Dr. Sneha Reddy',
    admission_date: '2026-11-29',
    status: 'Admitted',
  },
  {
    id: 'PAT-1005',
    name: 'Meenakshi Sundaram',
    age: 64,
    gender: 'Female',
    ward: 'General Ward',
    department: 'Oncology',
    doctor: 'Dr. Vikram Joshi',
    admission_date: '2026-11-19',
    status: 'Discharged',
  },
  {
    id: 'PAT-1006',
    name: 'Devansh Patel',
    age: 45,
    gender: 'Male',
    ward: 'Emergency',
    department: 'Neurology',
    doctor: 'Dr. Aarav Sharma',
    admission_date: '2026-11-30',
    status: 'Admitted',
  },
];

function readMockPatients() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(INITIAL_MOCK_PATIENTS),
      );
      return [...INITIAL_MOCK_PATIENTS];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fall back to initial seed if localStorage is unavailable or corrupted.
  }
  return [...INITIAL_MOCK_PATIENTS];
}

function writeMockPatients(patients) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  } catch {
    // Ignore storage quota errors in restricted environments.
  }
}

function generateNextMockId(patients) {
  const maxNumeric = patients.reduce((max, patient) => {
    const match = String(patient.id).match(/(\d+)$/);
    const num = match ? Number(match[1]) : 1000;
    return Number.isFinite(num) && num > max ? num : max;
  }, 1000);
  return `PAT-${maxNumeric + 1}`;
}

async function parseErrorResponse(response) {
  let message = `Request failed with status ${response.status}`;
  try {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await response.json();
      message =
        body?.error || body?.message || body?.detail || message;
    } else {
      const text = await response.text();
      if (text.trim()) {
        message = text.trim();
      }
    }
  } catch {
    // Keep default status error message.
  }
  return new Error(message);
}

/**
 * GET /patients
 * Supports optional search, ward, department, and doctor query params.
 */
export async function getPatients(filters = {}) {
  const { search = '', ward = '', department = '', doctor = '' } = filters;

  if (USE_MOCK_DATA) {
    const patients = readMockPatients();
    const normalizedSearch = search.trim().toLowerCase();

    return patients.filter((patient) => {
      if (
        normalizedSearch &&
        !patient.name.toLowerCase().includes(normalizedSearch)
      ) {
        return false;
      }
      if (ward && patient.ward !== ward) {
        return false;
      }
      if (department && patient.department !== department) {
        return false;
      }
      if (doctor && patient.doctor !== doctor) {
        return false;
      }
      return true;
    });
  }

  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (ward) params.set('ward', ward);
  if (department) params.set('department', department);
  if (doctor) params.set('doctor', doctor);

  const queryString = params.toString();
  const url = `${API_BASE_URL}/patients${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : data?.patients || [];
}

/**
 * POST /patients
 */
export async function createPatient(patientData) {
  if (USE_MOCK_DATA) {
    const patients = readMockPatients();
    const newPatient = {
      ...patientData,
      id: generateNextMockId(patients),
      name: patientData.name.trim(),
      age: Number(patientData.age),
      status: patientData.status || 'Admitted',
    };
    const updated = [newPatient, ...patients];
    writeMockPatients(updated);
    return newPatient;
  }

  const response = await fetch(`${API_BASE_URL}/patients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(patientData),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response.json();
}

/**
 * PUT /patients/:id
 */
export async function updatePatient(id, patientData) {
  if (USE_MOCK_DATA) {
    const patients = readMockPatients();
    const index = patients.findIndex((p) => String(p.id) === String(id));
    if (index === -1) {
      throw new Error('Patient record not found.');
    }
    const updatedPatient = {
      ...patients[index],
      ...patientData,
      id: patients[index].id,
      name: patientData.name.trim(),
      age: Number(patientData.age),
    };
    const nextPatients = [...patients];
    nextPatients[index] = updatedPatient;
    writeMockPatients(nextPatients);
    return updatedPatient;
  }

  const response = await fetch(
    `${API_BASE_URL}/patients/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(patientData),
    },
  );

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response.json();
}

/**
 * PATCH /patients/:id/discharge
 */
export async function dischargePatient(id) {
  if (USE_MOCK_DATA) {
    const patients = readMockPatients();
    const index = patients.findIndex((p) => String(p.id) === String(id));
    if (index === -1) {
      throw new Error('Patient record not found.');
    }
    const updatedPatient = {
      ...patients[index],
      status: 'Discharged',
    };
    const nextPatients = [...patients];
    nextPatients[index] = updatedPatient;
    writeMockPatients(nextPatients);
    return updatedPatient;
  }

  const response = await fetch(
    `${API_BASE_URL}/patients/${encodeURIComponent(id)}/discharge`,
    {
      method: 'PATCH',
      headers: { Accept: 'application/json' },
    },
  );

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response.json();
}

/**
 * DELETE /patients/:id
 */
export async function deletePatient(id) {
  if (USE_MOCK_DATA) {
    const patients = readMockPatients();
    const exists = patients.some((p) => String(p.id) === String(id));
    if (!exists) {
      throw new Error('Patient record not found.');
    }
    const filtered = patients.filter((p) => String(p.id) !== String(id));
    writeMockPatients(filtered);
    return { deleted: true, id };
  }

  const response = await fetch(
    `${API_BASE_URL}/patients/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    },
  );

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return { deleted: true, id };
  }

  return response.json();
}
