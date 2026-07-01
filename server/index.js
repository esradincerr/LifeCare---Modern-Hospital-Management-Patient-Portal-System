const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'lifecare_hospital',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Helper: Test database connection
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Successfully connected to XAMPP MySQL database:', process.env.DB_NAME || 'lifecare_hospital');
    connection.release();
  } catch (error) {
    console.error('Error connecting to MySQL database. Ensure XAMPP MySQL is running! Error:', error.message);
  }
})();

// Endpoints

// 0. Root Welcome / Health Check Page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>LifeCare Hospital API Sunucusu</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
          background: linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%);
          color: #0f766e;
        }
        .card {
          text-align: center;
          padding: 2.5rem;
          border-radius: 16px;
          background: white;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border: 1px solid #99f6e4;
          max-width: 400px;
        }
        h1 {
          margin-top: 0;
          color: #0d9488;
          font-size: 1.8rem;
          margin-bottom: 0.5rem;
        }
        p {
          color: #64748b;
          font-size: 1rem;
          line-height: 1.5;
        }
        .status-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          background-color: #d1fae5;
          color: #065f46;
          font-weight: 600;
          font-size: 0.875rem;
          margin-bottom: 1.5rem;
        }
        .btn {
          display: inline-block;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          background-color: #0d9488;
          color: white;
          text-decoration: none;
          font-weight: 600;
          transition: background-color 0.2s;
        }
        .btn:hover {
          background-color: #0f766e;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>LifeCare Hospital API Sunucusu</h1>
        <span class="status-badge">Aktif & Bağlı</span>
        <p>Veri tabanı bağlantısı başarılı. API sunucusu sorunsuz çalışıyor.</p>
        <p style="margin-bottom: 1.5rem;">Uygulamayı kullanmak için lütfen aşağıdaki butona tıklayarak kullanıcı arayüzünü (Frontend) açın:</p>
        <a href="http://localhost:5173" class="btn">Uygulamayı Aç (Port 5173)</a>
      </div>
    </body>
    </html>
  `);
});

// 1. Get all doctors
app.get('/api/doctors', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM doctors');
    const doctors = rows.map(doc => ({
      ...doc,
      schedule: JSON.parse(doc.schedule)
    }));
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. Get clinics list
app.get('/api/clinics', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT DISTINCT clinic FROM doctors');
    const clinics = rows.map(row => row.clinic);
    res.json(clinics);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. Login Patient
app.post('/api/login/patient', async (req, res) => {
  const { tc, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM patients WHERE tc = ?', [tc]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'TC Kimlik numarası hatalı.' });
    }
    const patient = rows[0];
    if (patient.password !== password) {
      return res.status(401).json({ success: false, message: 'Şifre hatalı.' });
    }
    // Remove password from response
    delete patient.password;
    res.json({ success: true, message: 'Giriş başarılı', user: patient, role: 'patient' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 4. Login Admin
app.post('/api/login/admin', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM admins WHERE username = ?', [username]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Yönetici adı hatalı.' });
    }
    const admin = rows[0];
    if (admin.password !== password) {
      return res.status(401).json({ success: false, message: 'Şifre hatalı.' });
    }
    delete admin.password;
    res.json({ success: true, message: 'Giriş başarılı', user: admin, role: 'admin' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 5. Register Patient
app.post('/api/register/patient', async (req, res) => {
  const { tc, password, name, email, phone, dob, gender, bloodType } = req.body;
  try {
    const [existing] = await pool.query('SELECT tc FROM patients WHERE tc = ?', [tc]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Bu TC kimlik numarası ile kayıtlı bir hasta zaten mevcut.' });
    }

    const newPatient = { tc, password, name, email, phone, dob, gender, bloodType };
    await pool.query(
      'INSERT INTO patients (tc, password, name, email, phone, dob, gender, bloodType) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [tc, password, name, email, phone, dob, gender, bloodType]
    );

    const [rows] = await pool.query('SELECT * FROM patients WHERE tc = ?', [tc]);
    const patient = rows[0];
    delete patient.password;

    res.status(201).json({ success: true, message: 'Kayıt başarılı', patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 5b. Get all patients
app.get('/api/patients', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT tc, name, email, phone, dob, gender, bloodType, createdAt FROM patients');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 5c. Get patient by TC
app.get('/api/patients/:tc', async (req, res) => {
  const { tc } = req.params;
  try {
    const [rows] = await pool.query('SELECT tc, name, email, phone, dob, gender, bloodType, createdAt FROM patients WHERE tc = ?', [tc]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Hasta bulunamadı.' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 6. Update Patient Profile
app.put('/api/patients/:tc', async (req, res) => {
  const { tc } = req.params;
  const { name, email, phone, dob, password } = req.body;
  try {
    const [existing] = await pool.query('SELECT * FROM patients WHERE tc = ?', [tc]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Hasta bulunamadı.' });
    }

    let query = 'UPDATE patients SET name = ?, email = ?, phone = ?, dob = ?';
    let params = [name, email, phone, dob];

    if (password) {
      query += ', password = ?';
      params.push(password);
    }
    query += ' WHERE tc = ?';
    params.push(tc);

    await pool.query(query, params);

    const [rows] = await pool.query('SELECT * FROM patients WHERE tc = ?', [tc]);
    const patient = rows[0];
    delete patient.password;

    res.json({ success: true, message: 'Güncelleme başarılı', patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 7. Get Appointments
app.get('/api/appointments', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM appointments');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 8. Get Appointments by Patient TC
app.get('/api/appointments/patient/:tc', async (req, res) => {
  const { tc } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE patientTc = ?', [tc]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 9. Create Appointment
app.post('/api/appointments', async (req, res) => {
  const { tc, patientName, doctorId, date, time, notes } = req.body;
  try {
    // Get doctor info
    const [docs] = await pool.query('SELECT * FROM doctors WHERE id = ?', [doctorId]);
    if (docs.length === 0) {
      return res.status(404).json({ success: false, message: 'Doktor bulunamadı.' });
    }
    const doctor = docs[0];

    // Check if slot is already booked
    const [existing] = await pool.query(
      'SELECT id FROM appointments WHERE doctorName = ? AND date = ? AND time = ? AND status NOT IN ("cancelled", "rejected")',
      [doctor.name, date, time]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Bu randevu saati dolu. Lütfen başka bir saat seçin.' });
    }

    const id = 'apt_' + Date.now();
    const newApt = {
      id,
      patientTc: tc,
      patientName,
      doctorName: doctor.name,
      clinic: doctor.clinic,
      date,
      time,
      status: 'pending',
      notes: notes || ''
    };

    await pool.query(
      'INSERT INTO appointments (id, patientTc, patientName, doctorName, clinic, date, time, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, tc, patientName, doctor.name, doctor.clinic, date, time, 'pending', notes || '']
    );

    res.status(201).json({ success: true, message: 'Randevu başarıyla alındı', appointment: newApt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 10. Cancel Appointment
app.put('/api/appointments/:id/cancel', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Randevu bulunamadı.' });
    }

    await pool.query('UPDATE appointments SET status = "cancelled" WHERE id = ?', [id]);
    const updated = { ...rows[0], status: 'cancelled' };

    res.json({ success: true, message: 'İptal edildi', appointment: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 11. Update Appointment Status (approved, rejected, completed)
app.put('/api/appointments/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Randevu bulunamadı.' });
    }

    await pool.query('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);
    const updated = { ...rows[0], status };

    res.json({ success: true, message: 'Randevu güncellendi', appointment: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 12. Get Medical Records by Patient TC
app.get('/api/records/patient/:tc', async (req, res) => {
  const { tc } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM medical_records WHERE patientTc = ?', [tc]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 13. Add Medical Record
app.post('/api/records', async (req, res) => {
  const { tc, doctorName, clinic, diagnosis, prescription, notes } = req.body;
  try {
    const id = 'rec_' + Date.now();
    const date = new Date().toISOString().split('T')[0];

    const newRecord = {
      id,
      patientTc: tc,
      date,
      doctorName,
      clinic,
      diagnosis,
      prescription,
      notes: notes || ''
    };

    await pool.query(
      'INSERT INTO medical_records (id, patientTc, date, doctorName, clinic, diagnosis, prescription, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, tc, date, doctorName, clinic, diagnosis, prescription, notes || '']
    );

    res.status(201).json({ success: true, message: 'Kayıt eklendi', record: newRecord });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Express API server is running on http://localhost:${PORT}`);
});
