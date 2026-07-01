// src/db/mockDb.ts

export interface Doctor {
    id: string;
    name: string;
    clinic: string;
    title: string;
    schedule: string[];
}

export interface Patient {
    tc: string;
    password?: string;
    name: string;
    email: string;
    phone: string;
    dob: string;
    gender: string;
    bloodType: string;
    createdAt?: string;
}

export interface Admin {
    username: string;
    password?: string;
    name: string;
    role: string;
}

export interface Appointment {
    id: string;
    patientTc: string;
    patientName: string;
    doctorName: string;
    clinic: string;
    date: string;
    time: string;
    status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
    notes?: string;
}

export interface MedicalRecord {
    id: string;
    patientTc: string;
    date: string;
    doctorName: string;
    clinic: string;
    diagnosis: string;
    prescription: string;
    notes?: string;
}

const API_BASE_URL = 'http://localhost:3001/api';

export const db = {
    async getDoctors(): Promise<Doctor[]> {
        const res = await fetch(`${API_BASE_URL}/doctors`);
        if (!res.ok) throw new Error('Hekim listesi alınamadı.');
        return res.json();
    },
    
    async getClinics(): Promise<string[]> {
        const res = await fetch(`${API_BASE_URL}/clinics`);
        if (!res.ok) throw new Error('Poliklinik listesi alınamadı.');
        return res.json();
    },

    async getDoctorsByClinic(clinic: string): Promise<Doctor[]> {
        const doctors = await this.getDoctors();
        return doctors.filter(doc => doc.clinic === clinic);
    },

    async getPatients(): Promise<Patient[]> {
        const res = await fetch(`${API_BASE_URL}/patients`);
        if (!res.ok) throw new Error('Hasta listesi alınamadı.');
        return res.json();
    },

    async getPatientByTc(tc: string): Promise<Patient | undefined> {
        try {
            const res = await fetch(`${API_BASE_URL}/patients/${tc}`);
            if (!res.ok) return undefined;
            return await res.json();
        } catch (err) {
            console.error('Error fetching patient:', err);
            return undefined;
        }
    },

    async registerPatient(patientData: Patient): Promise<{ success: boolean; message: string; patient?: Patient }> {
        const res = await fetch(`${API_BASE_URL}/register/patient`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });
        return res.json();
    },

    async updatePatientProfile(tc: string, updatedData: Partial<Patient>): Promise<{ success: boolean; message: string; patient?: Patient }> {
        const res = await fetch(`${API_BASE_URL}/patients/${tc}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        return res.json();
    },

    async loginPatient(tc: string, password?: string): Promise<{ success: boolean; message: string; user?: Patient; role?: string }> {
        const res = await fetch(`${API_BASE_URL}/login/patient`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tc, password })
        });
        if (res.status === 401) {
            const data = await res.json();
            return { success: false, message: data.message };
        }
        return res.json();
    },

    async loginAdmin(username: string, password?: string): Promise<{ success: boolean; message: string; user?: Admin; role?: string }> {
        const res = await fetch(`${API_BASE_URL}/login/admin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (res.status === 401) {
            const data = await res.json();
            return { success: false, message: data.message };
        }
        return res.json();
    },

    async getAppointments(): Promise<Appointment[]> {
        const res = await fetch(`${API_BASE_URL}/appointments`);
        if (!res.ok) throw new Error('Randevular alınamadı.');
        return res.json();
    },

    async getAppointmentsByPatient(tc: string): Promise<Appointment[]> {
        const res = await fetch(`${API_BASE_URL}/appointments/patient/${tc}`);
        if (!res.ok) throw new Error('Randevular alınamadı.');
        return res.json();
    },

    async createAppointment(tc: string, patientName: string, doctorId: string, date: string, time: string, notes?: string): Promise<{ success: boolean; message: string; appointment?: Appointment }> {
        const res = await fetch(`${API_BASE_URL}/appointments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tc, patientName, doctorId, date, time, notes })
        });
        return res.json();
    },

    async cancelAppointment(appointmentId: string): Promise<{ success: boolean; message: string; appointment?: Appointment }> {
        const res = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/cancel`, {
            method: 'PUT'
        });
        return res.json();
    },

    async updateAppointmentStatus(appointmentId: string, status: Appointment['status']): Promise<{ success: boolean; message: string; appointment?: Appointment }> {
        const res = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        return res.json();
    },

    async getMedicalRecords(): Promise<MedicalRecord[]> {
        // Records are generally fetched per patient for privacy, but we fallback
        return [];
    },

    async getRecordsByPatient(tc: string): Promise<MedicalRecord[]> {
        const res = await fetch(`${API_BASE_URL}/records/patient/${tc}`);
        if (!res.ok) throw new Error('Tıbbi geçmiş kayıtları alınamadı.');
        return res.json();
    },

    async addMedicalRecord(tc: string, doctorName: string, clinic: string, diagnosis: string, prescription: string, notes?: string): Promise<{ success: boolean; message: string; record?: MedicalRecord }> {
        const res = await fetch(`${API_BASE_URL}/records`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tc, doctorName, clinic, diagnosis, prescription, notes })
        });
        return res.json();
    }
};
