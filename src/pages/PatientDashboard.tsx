// src/pages/PatientDashboard.tsx
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, CalendarPlus, Calendar, FolderHeart, UserCog, LogOut, CalendarDays, Pill, Droplet, Clock, Eye, Save, X, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../db/mockDb';
import type { Appointment, MedicalRecord, Doctor, Patient } from '../db/mockDb';


interface PatientDashboardProps {
  initialPanel?: string;
  defaultClinic?: string;
  defaultDoctorId?: string;
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const cleanDate = dateStr.substring(0, 10);
  return cleanDate.split('-').reverse().join('.');
};

export const PatientDashboard: React.FC<PatientDashboardProps> = ({ 
  initialPanel = 'overview', 
  defaultClinic = '', 
  defaultDoctorId = '' 
}) => {
  const { currentUser, logout, login } = useAuth();
  const { showToast } = useToast();
  const [activePanel, setActivePanel] = useState<string>(initialPanel);
  
  // Dashboard states
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [nextAppointment, setNextAppointment] = useState<Appointment | null>(null);

  // Appointment Form state
  const [clinics, setClinics] = useState<string[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<string>(defaultClinic);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(defaultDoctorId);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [appointmentNotes, setAppointmentNotes] = useState<string>('');

  // Profile Form state
  const [profName, setProfName] = useState('');
  const [profEmail, setProfEmail] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profDob, setProfDob] = useState('');
  const [profPassword, setProfPassword] = useState('');

  // Modal record view state
  const [viewRecord, setViewRecord] = useState<MedicalRecord | null>(null);

  const patient = currentUser as Patient;
  const tc = patient?.tc || '';

  useEffect(() => {
    if (!patient) return;
    refreshData();
    
    const loadClinics = async () => {
      try {
        const clinicsList = await db.getClinics();
        setClinics(clinicsList);
      } catch (err) {
        console.error('Error fetching clinics:', err);
      }
    };
    loadClinics();

    // Init profile
    setProfName(patient.name);
    setProfEmail(patient.email);
    setProfPhone(patient.phone);
    setProfDob(patient.dob);
    setProfPassword('');
  }, [currentUser]);

  useEffect(() => {
    // If default fields change (from home booking)
    const loadDefaults = async () => {
      if (defaultClinic) {
        setSelectedClinic(defaultClinic);
        try {
          const docsList = await db.getDoctorsByClinic(defaultClinic);
          setDoctors(docsList);
        } catch (err) {
          console.error('Error loading default clinic doctors:', err);
        }
      }
    };
    loadDefaults();
    if (defaultDoctorId) {
      setSelectedDoctorId(defaultDoctorId);
    }
    if (initialPanel) {
      setActivePanel(initialPanel);
    }
  }, [defaultClinic, defaultDoctorId, initialPanel]);

  const refreshData = async () => {
    if (!tc) return;
    try {
      const appts = await db.getAppointmentsByPatient(tc);
      const recs = await db.getRecordsByPatient(tc);
      setAppointments(appts);
      setRecords(recs);

      // Calculate next appointment
      const next = appts
        .filter(a => (a.status === 'approved' || a.status === 'pending') && new Date(a.date).getTime() >= new Date().setHours(0,0,0,0))
        .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())[0];
      
      setNextAppointment(next || null);
    } catch (err) {
      console.error('Error refreshing data:', err);
    }
  };

  // Appointment scheduling change handlers
  const handleClinicChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedClinic(val);
    try {
      const docsList = await db.getDoctorsByClinic(val);
      setDoctors(docsList);
    } catch (err) {
      console.error('Error getting clinic doctors:', err);
    }
    setSelectedDoctorId('');
    setSelectedDate('');
    setAvailableTimes([]);
    setSelectedTime('');
  };

  const handleDoctorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDoctorId(e.target.value);
    setSelectedDate('');
    setAvailableTimes([]);
    setSelectedTime('');
  };

  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateVal = e.target.value;
    setSelectedDate(dateVal);
    setSelectedTime('');

    if (!selectedDoctorId || !dateVal) return;

    const doctor = doctors.find(d => d.id === selectedDoctorId);
    if (!doctor) return;

    try {
      // Filter available slots
      const allAppts = await db.getAppointments();
      const bookedTimes = allAppts
        .filter(apt => apt.doctorName === doctor.name && apt.date === dateVal && apt.status !== 'cancelled' && apt.status !== 'rejected')
        .map(apt => apt.time);

      const slots = doctor.schedule.filter(time => !bookedTimes.includes(time));
      setAvailableTimes(slots);
    } catch (err) {
      console.error('Error filtering slots:', err);
    }
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !selectedDoctorId || !selectedDate || !selectedTime) return;

    const res = await db.createAppointment(
      patient.tc,
      patient.name,
      selectedDoctorId,
      selectedDate,
      selectedTime,
      appointmentNotes
    );

    if (res.success) {
      showToast(`Randevu talebiniz başarıyla oluşturulmuştur. Tarih: ${formatDate(selectedDate)} Saat: ${selectedTime}. Lütfen yönetim onayını takip ediniz.`, 'success');
      setSelectedClinic('');
      setDoctors([]);
      setSelectedDoctorId('');
      setSelectedDate('');
      setAvailableTimes([]);
      setSelectedTime('');
      setAppointmentNotes('');
      
      refreshData();
      setActivePanel('overview');
    } else {
      showToast(res.message || "Randevu oluşturulamadı.", 'error');
    }
  };

  const handleCancelApt = async (aptId: string) => {
    if (!confirm("Bu randevuyu iptal etmek istediğinize emin misiniz?")) return;
    const res = await db.cancelAppointment(aptId);
    if (res.success) {
      showToast("Randevunuz başarıyla iptal edilmiştir.", 'success');
      refreshData();
    } else {
      showToast(res.message || "İptal başarısız.", 'error');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;

    const updated: any = { name: profName, email: profEmail, phone: profPhone, dob: profDob };
    if (profPassword.trim() !== '') {
      updated.password = profPassword;
    }

    const res = await db.updatePatientProfile(patient.tc, updated);
    if (res.success && res.patient) {
      showToast("Profil bilgileriniz başarıyla güncellendi.", 'success');
      login(res.patient, 'patient');
      setProfPassword('');
      refreshData();
    } else {
      showToast(res.message || "Profil güncellenemedi.", 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start my-8 animate-fade-in text-left">
      
      {/* Sidebar Panel */}
      <div className="glass-card p-6 rounded-3xl space-y-6">
        <div className="text-center space-y-3 pb-6 border-b border-slate-200">
          <div className="w-20 h-20 rounded-full bg-primary-bg text-primary flex items-center justify-center text-4xl font-bold border-2 border-primary-light mx-auto">
            {patient?.name.charAt(0)}
          </div>
          <div>
            <h3 className="font-bold text-lg text-dark leading-tight">{patient?.name}</h3>
            <p className="text-xs text-dark-muted mt-1">TC: {patient?.tc}</p>
          </div>
        </div>

        <ul className="space-y-1 list-none p-0 m-0">
          {[
            { id: 'overview', label: 'Genel Bakış', icon: <LayoutDashboard className="h-5 w-5" /> },
            { id: 'book-appointment', label: 'Randevu Al', icon: <CalendarPlus className="h-5 w-5" /> },
            { id: 'appointments', label: 'Randevularım', icon: <Calendar className="h-5 w-5" /> },
            { id: 'medical-records', label: 'Sağlık Geçmişim', icon: <FolderHeart className="h-5 w-5" /> },
            { id: 'profile', label: 'Profil Bilgileri', icon: <UserCog className="h-5 w-5" /> }
          ].map((item) => (
            <li key={item.id}>
              <button 
                onClick={() => setActivePanel(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold cursor-pointer border-none text-left transition-colors duration-300 ${
                  activePanel === item.id 
                    ? 'bg-primary-bg text-primary' 
                    : 'text-dark-muted hover:bg-slate-50 hover:text-primary bg-transparent'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            </li>
          ))}
          <li>
            <button 
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold cursor-pointer border-none text-left text-rose-600 hover:bg-rose-50 transition-colors duration-300 bg-transparent mt-4"
            >
              <LogOut className="h-5 w-5" />
              <span>Çıkış Yap</span>
            </button>
          </li>
        </ul>
      </div>

      {/* Main Content Area */}
      <div className="space-y-6">
        
        {/* PANEL: Overview (Genel Bakış) */}
        {activePanel === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-3xl font-extrabold text-dark">Merhaba, {currentUser?.name.split(' ')[0]}!</h2>
              <p className="text-sm text-dark-muted">LifeCare Hasta Portalına hoş geldiniz. Buradan tüm işlemlerinizi gerçekleştirebilirsiniz.</p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-white/50">
                <div className="w-12 h-12 rounded-xl bg-secondary-bg text-secondary flex items-center justify-center shrink-0">
                  <CalendarDays className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-dark truncate">
                    {nextAppointment ? `${formatDate(nextAppointment.date)} - ${nextAppointment.time}` : 'Yok'}
                  </h4>
                  <p className="text-xs text-dark-muted mt-0.5">Sıradaki Randevu</p>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-white/50">
                <div className="w-12 h-12 rounded-xl bg-primary-bg text-primary flex items-center justify-center shrink-0">
                  <Pill className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-dark">{records.length}</h4>
                  <p className="text-xs text-dark-muted mt-0.5">Tıbbi Kayıt / Reçete</p>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-white/50">
                <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Droplet className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-dark">{patient?.bloodType}</h4>
                  <p className="text-xs text-dark-muted mt-0.5">Kan Grubu</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="glass-card p-8 rounded-3xl border border-white/50 space-y-4">
              <h3 className="text-xl font-bold text-dark">Hızlı İşlemler</h3>
              <p className="text-sm text-dark-muted">Yapmak istediğiniz işlemi aşağıdaki menülerden hızlıca başlatabilirsiniz.</p>
              <div className="flex flex-wrap gap-4 pt-2">
                <button 
                  onClick={() => setActivePanel('book-appointment')}
                  className="px-5 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2 cursor-pointer border-none"
                >
                  <CalendarPlus className="h-4 w-4" /> Yeni Randevu Al
                </button>
                <button 
                  onClick={() => setActivePanel('medical-records')}
                  className="px-5 py-3 border border-primary text-primary font-bold rounded-2xl hover:bg-primary-bg transition-all duration-300 flex items-center gap-2 cursor-pointer bg-transparent"
                >
                  <FileText className="h-4 w-4" /> Reçetelerimi İncele
                </button>
                <button 
                  onClick={() => setActivePanel('profile')}
                  className="px-5 py-3 border border-primary text-primary font-bold rounded-2xl hover:bg-primary-bg transition-all duration-300 flex items-center gap-2 cursor-pointer bg-transparent"
                >
                  <UserCog className="h-4 w-4" /> Bilgilerimi Güncelle
                </button>
              </div>
            </div>

            {/* Next Appointment Card Details */}
            <div className="glass-card p-8 rounded-3xl border border-white/50 space-y-4">
              <h3 className="text-xl font-bold text-dark">Son Randevu Durumu</h3>
              {nextAppointment ? (
                <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-primary block uppercase tracking-wider">{nextAppointment.clinic} Poliklinik</span>
                    <h4 className="text-lg font-bold text-dark">{nextAppointment.doctorName}</h4>
                    <p className="text-xs text-dark-muted flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                       {formatDate(nextAppointment.date)} - Saat {nextAppointment.time}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <span className={`badge px-3 py-1.5 rounded-full text-xs font-bold ${
                      nextAppointment.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {nextAppointment.status === 'approved' ? 'Onaylandı' : 'Onay Bekliyor'}
                    </span>
                    {nextAppointment.status === 'pending' && (
                      <button 
                        onClick={() => handleCancelApt(nextAppointment.id)}
                        className="px-4 py-2 border border-rose-200 text-rose-600 rounded-xl hover:bg-rose-50 transition-colors text-xs font-bold cursor-pointer bg-transparent"
                      >
                        Randevuyu İptal Et
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-dark-muted space-y-3">
                  <Calendar className="h-12 w-12 mx-auto text-slate-300" />
                  <p className="text-sm">Yakın tarihte planlanmış bir randevunuz bulunmamaktadır.</p>
                  <button 
                    onClick={() => setActivePanel('book-appointment')}
                    className="px-4 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary-light shadow-sm transition-colors cursor-pointer border-none text-xs"
                  >
                    Randevu Al
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PANEL: Book Appointment (Randevu Al) */}
        {activePanel === 'book-appointment' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-dark">Yeni Randevu Al</h2>
            <div className="glass-card p-8 rounded-3xl border border-white/50">
              <form onSubmit={handleBookSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Poliklinik / Uzmanlık Alanı</label>
                    <select 
                      value={selectedClinic}
                      onChange={handleClinicChange}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm cursor-pointer font-medium text-slate-700"
                    >
                      <option value="" disabled>Bölüm seçin</option>
                      {clinics.map((c, idx) => (
                        <option key={idx} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Hekim Seçimi</label>
                    <select 
                      value={selectedDoctorId}
                      onChange={handleDoctorChange}
                      disabled={!selectedClinic}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm cursor-pointer font-medium text-slate-700 disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="" disabled>Hekim seçin</option>
                       {doctors.map(d => (
                        <option key={d.id} value={d.id}>{d.title} {d.name.startsWith('Dr. ') ? d.name.substring(4) : d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Tarih</label>
                    <input 
                      type="date" 
                      value={selectedDate}
                      min={new Date().toISOString().split('T')[0]}
                      disabled={!selectedDoctorId}
                      onChange={handleDateChange}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm disabled:bg-slate-50 disabled:text-slate-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Müsait Saatler</label>
                    <select 
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      disabled={!selectedDate || availableTimes.length === 0}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm cursor-pointer font-medium text-slate-700 disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="" disabled>Saat seçin</option>
                      {availableTimes.map((t, idx) => (
                        <option key={idx} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-dark">Varsa Şikayetiniz / Notunuz (İsteğe Bağlı)</label>
                  <textarea 
                    rows={3} 
                    value={appointmentNotes}
                    onChange={(e) => setAppointmentNotes(e.target.value)}
                    placeholder="Randevu öncesi hekimin bilmesini istediğiniz şikayetleri yazabilirsiniz..."
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm resize-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button 
                    type="button" 
                    onClick={() => setActivePanel('overview')}
                    className="px-5 py-3 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold text-sm cursor-pointer bg-transparent"
                  >
                    Vazgeç
                  </button>
                  <button 
                    type="submit" 
                    disabled={!selectedTime}
                    className="px-5 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-light shadow-md disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none cursor-pointer border-none text-sm"
                  >
                    Randevu Talebi Oluştur
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* PANEL: Appointments (Randevularım) */}
        {activePanel === 'appointments' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-dark">Randevularım</h2>
            <div className="glass-card p-6 rounded-3xl border border-white/50 overflow-hidden">
              <div className="overflow-x-auto w-full">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200">
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Poliklinik</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Doktor</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Tarih</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Saat</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Durum</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-dark-muted space-y-3">
                          <Calendar className="h-10 w-10 mx-auto text-slate-300" />
                          <p>Henüz randevu geçmişiniz bulunmamaktadır.</p>
                        </td>
                      </tr>
                    ) : (
                      appointments
                        .sort((a,b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime())
                        .map((apt) => {
                          const isCancelable = (apt.status === 'pending' || apt.status === 'approved') && new Date(`${apt.date}T${apt.time}`).getTime() > Date.now();
                          
                          // Badges mapping
                          let badgeClass = 'bg-amber-100 text-amber-700';
                          let badgeText = 'Bekliyor';
                          if (apt.status === 'approved') { badgeClass = 'bg-emerald-100 text-emerald-700'; badgeText = 'Onaylandı'; }
                          else if (apt.status === 'completed') { badgeClass = 'bg-sky-100 text-sky-700'; badgeText = 'Tamamlandı'; }
                          else if (apt.status === 'cancelled') { badgeClass = 'bg-slate-100 text-slate-600'; badgeText = 'İptal Edildi'; }
                          else if (apt.status === 'rejected') { badgeClass = 'bg-rose-100 text-rose-700'; badgeText = 'Reddedildi'; }

                          return (
                            <tr key={apt.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                              <td className="p-4 font-semibold text-dark">{apt.clinic}</td>
                              <td className="p-4 text-slate-700">{apt.doctorName}</td>
                               <td className="p-4 text-slate-700">{formatDate(apt.date)}</td>
                              <td className="p-4 text-slate-700 font-medium">{apt.time}</td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeClass}`}>{badgeText}</span>
                              </td>
                              <td className="p-4">
                                {isCancelable ? (
                                  <button 
                                    onClick={() => handleCancelApt(apt.id)}
                                    className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition-colors cursor-pointer border-none"
                                    title="Randevuyu İptal Et"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                ) : '-'}
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PANEL: Medical Records (Tıbbi Kayıtlar) */}
        {activePanel === 'medical-records' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-dark">Tıbbi Kayıtlarım ve Reçetelerim</h2>
            <div className="glass-card p-6 rounded-3xl border border-white/50 overflow-hidden">
              <div className="overflow-x-auto w-full">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200">
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Tarih</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Bölüm / Doktor</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Teşhis / Tanı</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-dark-muted space-y-3">
                          <Pill className="h-10 w-10 mx-auto text-slate-300" />
                          <p>Sistemde henüz tanı veya reçete kaydınız bulunmamaktadır.</p>
                        </td>
                      </tr>
                    ) : (
                      records
                        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .map((rec) => (
                          <tr key={rec.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                             <td className="p-4 text-slate-700">{formatDate(rec.date)}</td>
                            <td className="p-4 text-left">
                              <div className="font-semibold text-dark">{rec.clinic}</div>
                              <div className="text-xs text-dark-muted">{rec.doctorName}</div>
                            </td>
                            <td className="p-4 font-bold text-primary">{rec.diagnosis}</td>
                            <td className="p-4">
                              <button 
                                onClick={() => setViewRecord(rec)}
                                className="px-4 py-1.5 border border-primary text-primary hover:bg-primary hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer bg-transparent"
                              >
                                <Eye className="h-3.5 w-3.5" /> İncele
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PANEL: Profile (Profil Ayarları) */}
        {activePanel === 'profile' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-dark">Profil Bilgilerimi Düzenle</h2>
            <div className="glass-card p-8 rounded-3xl border border-white/50">
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">TC Kimlik Numarası (Değiştirilemez)</label>
                    <input 
                      type="text" 
                      value={patient?.tc} 
                      disabled 
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-400 outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Ad Soyad</label>
                    <input 
                      type="text" 
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                      required 
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">E-posta Adresi</label>
                    <input 
                      type="email" 
                      value={profEmail}
                      onChange={(e) => setProfEmail(e.target.value)}
                      required 
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Telefon Numarası</label>
                    <input 
                      type="tel" 
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                      required 
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Doğum Tarihi</label>
                    <input 
                      type="date" 
                      value={profDob}
                      onChange={(e) => setProfDob(e.target.value)}
                      required 
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-dark">Kan Grubu (Değiştirilemez)</label>
                    <input 
                      type="text" 
                      value={patient?.bloodType} 
                      disabled 
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-400 outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-dark">Yeni Şifre (Giriş şifrenizi değiştirmek istemiyorsanız boş bırakın)</label>
                  <input 
                    type="password" 
                    value={profPassword}
                    onChange={(e) => setProfPassword(e.target.value)}
                    minLength={3}
                    placeholder="Yeni şifrenizi girin" 
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                  />
                </div>

                <div className="text-right pt-3">
                  <button 
                    type="submit" 
                    className="px-6 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer border-none text-sm"
                  >
                    <Save className="h-4 w-4" /> Bilgileri Güncelle
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Record details view Modal */}
      {viewRecord && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-dark">Tıbbi Kayıt Detayı</h3>
              <button 
                onClick={() => setViewRecord(null)}
                className="p-1 hover:bg-slate-200 rounded-full transition-colors cursor-pointer border-none bg-transparent"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <strong className="text-xs uppercase text-dark-muted block tracking-wider">Tarih</strong>
                   <span className="text-sm font-semibold text-slate-800">{formatDate(viewRecord.date)}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <strong className="text-xs uppercase text-dark-muted block tracking-wider">Bölüm / Hekim</strong>
                  <span className="text-sm font-semibold text-slate-800 truncate block">{viewRecord.doctorName} ({viewRecord.clinic})</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-dark-muted tracking-wider block">Tanı / Teşhis</label>
                <div className="p-4 bg-slate-50 font-bold text-primary rounded-xl border border-slate-100">
                  {viewRecord.diagnosis}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-dark-muted tracking-wider block">Yazılan Reçete</label>
                <div className="p-4 bg-primary-bg text-primary border border-primary-light/40 rounded-xl font-mono text-sm leading-relaxed">
                  {viewRecord.prescription}
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-xs font-bold uppercase text-dark-muted tracking-wider block">Doktor Önerileri ve Notlar</label>
                <p className="text-sm text-dark-muted bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed min-h-16">
                  {viewRecord.notes || 'Hekim tarafından ek bir not girilmemiştir.'}
                </p>
              </div>
            </div>
            
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setViewRecord(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-colors cursor-pointer border-none text-sm"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
