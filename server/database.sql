-- Create Database
CREATE DATABASE IF NOT EXISTS lifecare_hospital CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;
USE lifecare_hospital;

-- Table: doctors
CREATE TABLE IF NOT EXISTS doctors (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    clinic VARCHAR(100) NOT NULL,
    title VARCHAR(50) NOT NULL,
    schedule TEXT NOT NULL -- Store schedule times as a JSON array or comma separated string (e.g. '["09:00", "09:30"]')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Table: patients
CREATE TABLE IF NOT EXISTS patients (
    tc VARCHAR(11) PRIMARY KEY,
    password VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    dob DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    bloodType VARCHAR(10) NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Table: admins
CREATE TABLE IF NOT EXISTS admins (
    username VARCHAR(50) PRIMARY KEY,
    password VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Table: appointments
CREATE TABLE IF NOT EXISTS appointments (
    id VARCHAR(50) PRIMARY KEY,
    patientTc VARCHAR(11) NOT NULL,
    patientName VARCHAR(100) NOT NULL,
    doctorName VARCHAR(100) NOT NULL,
    clinic VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    time VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    notes TEXT,
    FOREIGN KEY (patientTc) REFERENCES patients(tc) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Table: medical_records
CREATE TABLE IF NOT EXISTS medical_records (
    id VARCHAR(50) PRIMARY KEY,
    patientTc VARCHAR(11) NOT NULL,
    date DATE NOT NULL,
    doctorName VARCHAR(100) NOT NULL,
    clinic VARCHAR(100) NOT NULL,
    diagnosis VARCHAR(255) NOT NULL,
    prescription TEXT NOT NULL,
    notes TEXT,
    FOREIGN KEY (patientTc) REFERENCES patients(tc) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- Insert Seed Data: doctors
INSERT INTO doctors (id, name, clinic, title, schedule) VALUES
('doc_1', 'Dr. Ahmet Yılmaz', 'Kardiyoloji', 'Prof. Dr.', '["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:30", "14:00", "14:30", "15:00", "15:30"]'),
('doc_2', 'Dr. Elif Kaya', 'Nöroloji', 'Doç. Dr.', '["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00"]'),
('doc_3', 'Dr. Can Demir', 'Çocuk Sağlığı', 'Uzm. Dr.', '["09:30", "10:00", "10:30", "11:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"]'),
('doc_4', 'Dr. Ayşe Aksoy', 'Dahiliye', 'Doç. Dr.', '["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:30", "14:00", "14:30", "15:00", "15:30"]'),
('doc_5', 'Dr. Murat Şahin', 'Göz Hastalıkları', 'Uzm. Dr.', '["10:00", "10:30", "11:00", "11:30", "13:30", "14:00", "14:30", "15:00"]');

-- Insert Seed Data: patients
INSERT INTO patients (tc, password, name, email, phone, dob, gender, bloodType, createdAt) VALUES
('11111111111', '123', 'Mehmet Öztürk', 'mehmet@example.com', '05551234567', '1985-05-12', 'Erkek', 'A Rh+', NOW());

-- Insert Seed Data: admins
INSERT INTO admins (username, password, name, role) VALUES
('admin', 'admin', 'Başhekim Dr. Sinan Öztürk', 'admin');

-- Insert Seed Data: appointments
INSERT INTO appointments (id, patientTc, patientName, doctorName, clinic, date, time, status, notes) VALUES
('apt_1', '11111111111', 'Mehmet Öztürk', 'Dr. Ahmet Yılmaz', 'Kardiyoloji', CURDATE() + INTERVAL 1 DAY, '10:00', 'approved', 'Rutin kontrol.');

-- Insert Seed Data: medical_records
INSERT INTO medical_records (id, patientTc, date, doctorName, clinic, diagnosis, prescription, notes) VALUES
('rec_1', '11111111111', '2026-05-15', 'Dr. Ahmet Yılmaz', 'Kardiyoloji', 'Hipertansiyon Kontrolü', 'Concor 5mg 1x1, Co-Diovan 160mg 1x1', 'Tansiyon stabil seyrediyor. Tuzsuz diyet ve düzenli yürüyüşe devam etmesi önerildi.');
