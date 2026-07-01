// src/App.tsx
import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { PatientDashboard } from './pages/PatientDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import './App.css';

const App: React.FC = () => {
  const { currentUser, userRole } = useAuth();
  const { showToast } = useToast();
  const [currentTab, setCurrentTab] = useState<string>('home');
  
  // States passed to booking portal
  const [quickBookClinic, setQuickBookClinic] = useState<string>('');
  const [quickBookDoctorId, setQuickBookDoctorId] = useState<string>('');
  const [dashboardInitialPanel, setDashboardInitialPanel] = useState<string>('overview');

  useEffect(() => {
    // Redirect logged in users if they are on a guest tab
    if (currentUser) {
      if (userRole === 'patient' && (currentTab === 'login' || currentTab === 'register')) {
        setCurrentTab('patient-dashboard');
      } else if (userRole === 'admin' && currentTab === 'login') {
        setCurrentTab('admin-dashboard');
      }
    } else {
      // If logged out but still on a dashboard, redirect to login page
      if (currentTab === 'patient-dashboard' || currentTab === 'admin-dashboard') {
        setCurrentTab('login');
      }
    }
  }, [currentUser, userRole, currentTab]);

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
  };

  const handleQuickBook = (clinic?: string, doctorId?: string) => {
    if (!currentUser) {
      showToast("Randevu alabilmek için lütfen önce hasta girişi yapın veya kayıt olun.", 'error');
      setCurrentTab('login');
      return;
    }
    if (userRole !== 'patient') {
      showToast("Randevu alma paneli yalnızca hastalar için geçerlidir.", 'error');
      return;
    }

    setQuickBookClinic(clinic || '');
    setQuickBookDoctorId(doctorId || '');
    setDashboardInitialPanel('book-appointment');
    setCurrentTab('patient-dashboard');
  };

  const handleScrollToSection = (sectionId: string) => {
    if (currentTab !== 'home') {
      setCurrentTab('home');
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen relative bg-[#f8fafc]">
      {/* Dynamic light radial mesh background */}
      <div className="fixed inset-0 -z-20 bg-gradient-mesh"></div>

      {/* Nav bar */}
      <Navbar 
        currentTab={currentTab} 
        onChangeTab={handleTabChange} 
        onScrollToSection={handleScrollToSection} 
      />

      {/* Main Pages Router wrapper */}
      <main className="flex-grow w-full">
        {currentTab === 'home' && (
          <Home
            onQuickBook={handleQuickBook}
            onNavigate={handleTabChange}
          />
        )}
        
        {currentTab === 'login' && (
          <div className="max-w-7xl w-full mx-auto px-6 py-8">
            <Login
              initialTab="login"
              onNavigate={handleTabChange}
            />
          </div>
        )}

        {currentTab === 'register' && (
          <div className="max-w-7xl w-full mx-auto px-6 py-8">
            <Login
              initialTab="register"
              onNavigate={handleTabChange}
            />
          </div>
        )}

        {currentTab === 'patient-dashboard' && currentUser && userRole === 'patient' && (
          <div className="max-w-7xl w-full mx-auto px-6 py-8">
            <PatientDashboard
              initialPanel={dashboardInitialPanel}
              defaultClinic={quickBookClinic}
              defaultDoctorId={quickBookDoctorId}
            />
          </div>
        )}

        {currentTab === 'admin-dashboard' && currentUser && userRole === 'admin' && (
          <div className="max-w-7xl w-full mx-auto px-6 py-8">
            <AdminDashboard />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white text-slate-500 py-16 mt-0 text-left">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <h3 className="text-slate-800 text-xl font-bold flex items-center gap-2">
              <Activity className="h-6 w-6 text-primary" />
              <span className="text-neon">LifeCare</span>
              <span>Hastanesi</span>
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              Güvenilir, yüksek teknolojili ve insan odaklı sağlık hizmetlerimizle yaşam kalitenizi artırmak için çalışıyoruz.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-slate-700 font-bold text-xs uppercase tracking-[0.2em]">Hızlı Menü</h4>
            <ul className="space-y-2 list-none p-0 m-0 text-sm">
              {[
                { label: 'Ana Sayfa', action: () => handleTabChange('home') },
                { label: 'Hizmetlerimiz', action: () => handleScrollToSection('services-section') },
                { label: 'Doktorlarımız', action: () => handleScrollToSection('doctors-section') },
                { label: 'Hasta Portalı', action: () => handleTabChange(currentUser ? (userRole === 'patient' ? 'patient-dashboard' : 'admin-dashboard') : 'login') },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={item.action}
                    className="text-slate-500 hover:text-primary transition-colors cursor-pointer border-none bg-transparent font-medium"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-slate-700 font-bold text-xs uppercase tracking-[0.2em]">Acil Durum İletişim</h4>
            <div className="space-y-2">
              <p className="text-xl font-black text-primary">Acil: 112</p>
              <p className="text-sm text-slate-500">Hastane: +90 (212) 555 44 33</p>
              <p className="text-sm text-slate-500">acil@lifecarehospital.com</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 border-t border-slate-100 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <p>&copy; 2026 LifeCare Hastanesi. Tüm Hakları Saklıdır.</p>
          <p>Güvenli &middot; Hızlı &middot; Modern</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
