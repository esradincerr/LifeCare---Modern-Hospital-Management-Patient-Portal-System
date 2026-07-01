# LifeCare - Modern Hospital Management & Patient Portal System

LifeCare is a premium, modern, full-stack hospital management web application. It offers an intuitive patient appointment booking portal and a robust administrative panel for doctors/administrators. 

The application features a modern glassmorphic UI, a bento-grid services layout, dynamic scrollspy navigation, a full-screen autoplaying video hero banner, and a secure Node.js/MySQL backend.

---

## 🌟 Key Features

### 🖥️ Homepage & Navigation
*   **Hero Video Banner:** Full-screen autoplaying background video (`hastane_tanitim_yazisiz_10sn.mp4`) with an elegant frosted-glass mask to optimize front-text readability.
*   **Dynamic Scrollspy Navbar:** Smart header that transitions from transparent to frosted-white on scroll. Navigation links automatically light up in teal based on the current scroll position.
*   **Bento Clinic Grid:** Uniformly-sized cards showcasing specialized clinics (Cardiology, Neurology, Pediatrics, Internal Medicine, Ophthalmology) with matching illustrations.

### 🩺 Patient Portal
*   **Appointment Booking:** Quick, real-time appointment booking panel matching available slots for each doctor.
*   **Dashboard Overview:** Displays total appointments, medical history, and status updates (approved, pending, rejected).
*   **Medical Files:** Secure digital records showing diagnoses, prescribed medications, and doctor notes.

### 💼 Admin / Doctor Dashboard
*   **Real-time Statistics:** Interactive panel showing registered patients, appointments, and pending approval metrics.
*   **Appointment Management:** Approve, reject, or complete patient appointments in real-time.
*   **Electronic Health Records (EHR):** Full-screen, responsive patient record modal allowing doctors to search patient histories, view past prescriptions, and insert new diagnoses/prescriptions directly into their folders.

---

## 🛠️ Technology Stack

*   **Frontend:** React.js, TypeScript, Vite, Tailwind CSS, Lucide React (Icons)
*   **Backend:** Node.js, Express.js
*   **Database:** MySQL (local MySQL or XAMPP)

---

## 🚀 Getting Started

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and a MySQL server installed (such as [XAMPP](https://www.apachefriends.org/)).

### 2. Database Configuration
1. Open your MySQL client (e.g., phpMyAdmin via XAMPP).
2. Create a new database named `lifecare_hospital`.
3. Import the SQL schema and seed data from the database script:
   ```bash
   server/database.sql
   ```

### 3. Backend Setup
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
4. Edit the `.env` file to configure your MySQL connection details:
   ```env
   PORT=3001
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=lifecare_hospital
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend server should run on `http://localhost:3001`.

### 4. Frontend Setup
1. Navigate back to the project root directory:
   ```bash
   cd ..
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The application will run on `http://localhost:5173`. Open this URL in your web browser.

---

## 🔒 Login Credentials (Demo)

*   **Admin/Chief Physician Account:**
    *   **TC / ID:** `99999999999`
    *   **Password:** `admin123`
*   **Demo Patient Account:**
    *   **TC / ID:** `11111111111`
    *   **Password:** `password123`

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
