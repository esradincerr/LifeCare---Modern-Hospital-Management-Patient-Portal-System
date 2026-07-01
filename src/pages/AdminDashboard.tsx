// src/pages/AdminDashboard.tsx
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, CalendarCheck2, UsersRound, LogOut, Check, X, Users, CalendarCheck, Clock, Search, FolderKanban, FileWarning } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../db/mockDb';
import type { Appointment, Patient, Doctor, MedicalRecord } from '../db/mockDb';

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const cleanDate = dateStr.substring(0, 10);
  return cleanDate.split('-').reverse().join('.');
};

export const AdminDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();
  const [activePanel, setActivePanel] = useState<string>('overview');

  // Stats states
  const [stats, setStats] = useState({ patients: 0, appointments: 0, pending: 0 });
  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  const [appointmentsList, setAppointmentsList] = useState<Appointment[]>([]);
  const [patientsList, setPatientsList] = useState<Patient[]>([]);
  const [searchPatientQuery, setSearchPatientQuery] = useState('');

  // Medical History Modal state
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [modalTab, setModalTab] = useState<'records' | 'add'>('records');
  const [patientRecords, setPatientRecords] = useState<MedicalRecord[]>([]);

  // Add Record Form State
  const [addRecClinic, setAddRecClinic] = useState('Dahiliye');
  const [addRecDoctor, setAddRecDoctor] = useState('Dr. Ayşe Aksoy');
  const [addRecDiagnosis, setAddRecDiagnosis] = useState('');
  const [addRecPrescription, setAddRecPrescription] = useState('');
  const [addRecNotes, setAddRecNotes] = useState('');

  useEffect(() => {
    refreshDashboard();
  }, []);

  const refreshDashboard = async () => {
    try {
      const patients = await db.getPatients();
      const appts = await db.getAppointments();
      const docs = await db.getDoctors();
      const pendingCount = appts.filter(a => a.status === 'pending').length;

      setStats({
        patients: patients.length,
        appointments: appts.length,
        pending: pendingCount
      });

      setDoctorsList(docs);
      setAppointmentsList(appts);
      setPatientsList(patients);
    } catch (err) {
      console.error('Error refreshing admin dashboard stats:', err);
    }
  };

  const handleApptDecision = async (aptId: string, status: Appointment['status']) => {
    let msg = "Bu randevuyu onaylamak istiyor musunuz?";
    if (status === 'rejected') msg = "Bu randevuyu reddetmek istiyor musunuz?";
    if (status === 'completed') msg = "Randevunun başarıyla gerçekleştiğini onaylıyor musunuz?";

    if (!confirm(msg)) return;

    try {
      const res = await db.updateAppointmentStatus(aptId, status);
      if (res.success && res.appointment) {
        showToast("Randevu durumu güncellendi.", 'success');
        refreshDashboard();
        
        // If completed, let's automatically offer to write medical history
        if (status === 'completed') {
          const apt = res.appointment;
          const patient = await db.getPatientByTc(apt.patientTc);
          if (patient) {
            openHistoryModal(patient, 'add', apt.doctorName, apt.clinic);
          }
        }
      } else {
        showToast(res.message || "İşlem başarısız.", 'error');
      }
    } catch (err) {
      console.error('Error updating appointment decision:', err);
    }
  };

  const openHistoryModal = async (patient: Patient, tab: 'records' | 'add' = 'records', defaultDoc: string = '', defaultClinic: string = '') => {
    setSelectedPatient(patient);
    setModalTab(tab);
    try {
      const recs = await db.getRecordsByPatient(patient.tc);
      setPatientRecords(recs);
    } catch (err) {
      console.error('Error fetching patient records:', err);
    }

    // Reset and populate defaults
    setAddRecClinic(defaultClinic || 'Dahiliye');
    setAddRecDoctor(defaultDoc || 'Dr. Ayşe Aksoy');
    setAddRecDiagnosis('');
    setAddRecPrescription('');
    setAddRecNotes('');
  };

  const handleNewRecordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    try {
      const res = await db.addMedicalRecord(
        selectedPatient.tc,
        addRecDoctor,
        addRecClinic,
        addRecDiagnosis,
        addRecPrescription,
        addRecNotes
      );

      if (res.success) {
        showToast("Tıbbi geçmiş ve reçete başarıyla hastanın dosyasına eklendi.", 'success');
        setAddRecDiagnosis('');
        setAddRecPrescription('');
        setAddRecNotes('');
        const recs = await db.getRecordsByPatient(selectedPatient.tc);
        setPatientRecords(recs);
        setModalTab('records');
        refreshDashboard();
      } else {
        showToast(res.message || "Kayıt eklenirken bir sorun oluştu.", 'error');
      }
    } catch (err) {
      console.error('Error saving new medical record:', err);
    }
  };

  const filteredPatients = patientsList.filter(p => 
    p.tc.includes(searchPatientQuery) || p.name.toLowerCase().includes(searchPatientQuery.toLowerCase())
  );

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start my-8 animate-fade-in text-left">
      
      {/* Sidebar Panel */}
      <div className="glass-card p-6 rounded-3xl space-y-6">
        <div className="text-center space-y-3 pb-6 border-b border-slate-200">
          <div className="w-20 h-20 rounded-full bg-secondary-bg text-secondary flex items-center justify-center text-4xl font-bold border-2 border-secondary mx-auto">
            {currentUser?.name.charAt(currentUser.name.lastIndexOf(' ') + 1)}
          </div>
          <div>
            <h3 className="font-bold text-lg text-dark leading-tight">{currentUser?.name}</h3>
            <p className="text-xs text-dark-muted mt-1">Yetki: Hastane Yönetimi</p>
          </div>
        </div>

        <ul className="space-y-1 list-none p-0 m-0">
          {[
            { id: 'overview', label: 'İstatistikler', icon: <LayoutDashboard className="h-5 w-5" /> },
            { id: 'appointments', label: 'Randevu Yönetimi', icon: <CalendarCheck2 className="h-5 w-5" /> },
            { id: 'patients', label: 'Hasta Dosyaları', icon: <UsersRound className="h-5 w-5" /> }
          ].map((item) => (
            <li key={item.id}>
              <button 
                onClick={() => setActivePanel(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold cursor-pointer border-none text-left transition-colors duration-300 ${
                  activePanel === item.id 
                    ? 'bg-secondary-bg text-secondary' 
                    : 'text-dark-muted hover:bg-slate-50 hover:text-secondary bg-transparent'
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

      {/* Content Area */}
      <div className="space-y-6">
        
        {/* PANEL: Overview (İstatistikler) */}
        {activePanel === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-3xl font-extrabold text-dark">Yönetim Paneli</h2>
              <p className="text-sm text-dark-muted">Hastane genel işleyiş verileri ve onay bekleyen talepler.</p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-white/50">
                <div className="w-12 h-12 rounded-xl bg-primary-bg text-primary flex items-center justify-center shrink-0">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-dark">{stats.patients}</h4>
                  <p className="text-xs text-dark-muted mt-0.5">Kayıtlı Hasta</p>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-white/50">
                <div className="w-12 h-12 rounded-xl bg-secondary-bg text-secondary flex items-center justify-center shrink-0">
                  <CalendarCheck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-dark">{stats.appointments}</h4>
                  <p className="text-xs text-dark-muted mt-0.5">Toplam Randevu</p>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-white/50">
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-dark">{stats.pending}</h4>
                  <p className="text-xs text-dark-muted mt-0.5">Bekleyen Onay</p>
                </div>
              </div>
            </div>

            {/* Doctors status table */}
            <div className="glass-card p-8 rounded-3xl border border-white/50 space-y-4">
              <h3 className="text-xl font-bold text-dark">Hızlı Doktor Durumu</h3>
              <div className="overflow-x-auto w-full">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200">
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Hekim</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Poliklinik</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Unvan</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Çalışma Saat Sayısı</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctorsList.map(doc => (
                      <tr key={doc.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 font-bold text-slate-800">{doc.title} {doc.name.startsWith('Dr. ') ? doc.name.substring(4) : doc.name}</td>
                        <td className="p-4 text-slate-700">{doc.clinic}</td>
                        <td className="p-4">
                          <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">{doc.title.split('.')[0]}</span>
                        </td>
                        <td className="p-4 text-slate-700 font-semibold">{doc.schedule.length} Saat / Gün</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PANEL: Appointments (Randevu Yönetimi) */}
        {activePanel === 'appointments' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-dark">Randevu Onay ve İptal Merkezi</h2>
            <div className="glass-card p-6 rounded-3xl border border-white/50 overflow-hidden">
              <div className="overflow-x-auto w-full">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200">
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Hasta TC / Ad</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Bölüm / Doktor</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Tarih & Saat</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Açıklama / Not</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Durum</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Karar / İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointmentsList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-dark-muted space-y-3">
                          <Clock className="h-10 w-10 mx-auto text-slate-300" />
                          <p>Sistemde kayıtlı randevu bulunamadı.</p>
                        </td>
                      </tr>
                    ) : (
                      appointmentsList
                        .sort((a,b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime())
                        .map((apt) => {
                          let badgeClass = 'bg-amber-100 text-amber-700';
                          let badgeText = 'Bekliyor';
                          if (apt.status === 'approved') { badgeClass = 'bg-emerald-100 text-emerald-700'; badgeText = 'Onaylandı'; }
                          else if (apt.status === 'completed') { badgeClass = 'bg-sky-100 text-sky-700'; badgeText = 'Tamamlandı'; }
                          else if (apt.status === 'cancelled') { badgeClass = 'bg-slate-100 text-slate-600'; badgeText = 'İptal Edildi'; }
                          else if (apt.status === 'rejected') { badgeClass = 'bg-rose-100 text-rose-700'; badgeText = 'Reddedildi'; }

                          return (
                            <tr key={apt.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                              <td className="p-4">
                                <div className="font-bold text-slate-800">{apt.patientName}</div>
                                <div className="text-xs text-dark-muted">TC: {apt.patientTc}</div>
                              </td>
                              <td className="p-4 text-left">
                                <div className="font-semibold text-dark">{apt.clinic}</div>
                                <div className="text-xs text-dark-muted">{apt.doctorName}</div>
                              </td>
                              <td className="p-4">
                                  <div>{formatDate(apt.date)}</div>
                                <div className="font-bold text-primary">Saat: {apt.time}</div>
                              </td>
                              <td className="p-4">
                                <span 
                                  className="text-xs text-dark-muted italic max-w-32 truncate block" 
                                  title={apt.notes}
                                >
                                  {apt.notes || '-'}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeClass}`}>{badgeText}</span>
                              </td>
                              <td className="p-4">
                                <div className="flex gap-2">
                                  {apt.status === 'pending' ? (
                                    <>
                                      <button 
                                        onClick={() => handleApptDecision(apt.id, 'approved')}
                                        className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors cursor-pointer border-none"
                                        title="Onayla"
                                      >
                                        <Check className="h-4 w-4" />
                                      </button>
                                      <button 
                                        onClick={() => handleApptDecision(apt.id, 'rejected')}
                                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition-colors cursor-pointer border-none"
                                        title="Reddet"
                                      >
                                        <X className="h-4 w-4" />
                                      </button>
                                    </>
                                  ) : (
                                    apt.status === 'approved' ? (
                                      <button 
                                        onClick={() => handleApptDecision(apt.id, 'completed')}
                                        className="px-3 py-1 bg-sky-600 text-white font-bold rounded-lg hover:bg-sky-700 text-xs cursor-pointer border-none"
                                      >
                                        Tamamla
                                      </button>
                                    ) : '-'
                                  )}
                                </div>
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

        {/* PANEL: Patients (Hasta Listesi ve Reçete Girişi) */}
        {activePanel === 'patients' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-dark">Hastalar ve Tıbbi Geçmiş Yönetimi</h2>
            
            <div className="glass-card p-4 rounded-2xl border border-white/50">
              <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-muted h-5 w-5" />
                <input 
                  type="text" 
                  placeholder="Hasta TC veya adına göre arayın..." 
                  value={searchPatientQuery}
                  onChange={(e) => setSearchPatientQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                />
              </div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-white/50 overflow-hidden">
              <div className="overflow-x-auto w-full">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200">
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">TC Kimlik No</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Ad Soyad</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Kan Grubu</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">Telefon / Yaş</th>
                      <th className="p-4 font-semibold text-dark-muted uppercase text-xs">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-dark-muted space-y-3">
                          <UsersRound className="h-10 w-10 mx-auto text-slate-300" />
                          <p>Kayıtlı hasta bulunamadı.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredPatients.map((p) => {
                        const age = new Date().getFullYear() - new Date(p.dob).getFullYear();
                        return (
                          <tr key={p.tc} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                            <td className="p-4 font-bold text-slate-800">{p.tc}</td>
                            <td className="p-4 text-slate-700">{p.name}</td>
                            <td className="p-4 font-extrabold text-rose-600">{p.bloodType}</td>
                            <td className="p-4 text-slate-700">
                              {p.phone} / {age} Yaş ({p.gender})
                            </td>
                            <td className="p-4">
                              <button 
                                onClick={() => openHistoryModal(p)}
                                className="px-4 py-1.5 border border-primary text-primary hover:bg-primary hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer bg-transparent"
                              >
                                <FolderKanban className="h-3.5 w-3.5" /> Sağlık Dosyası
                              </button>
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
      </div>
    </div>

    {/* Patient History Modal (placed outside containing block) */}
    {selectedPatient && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-start justify-center overflow-y-auto p-4 pt-12">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-fade-in mb-12">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-dark">Hasta Tıbbi Geçmiş Kartı</h3>
              <button 
                onClick={() => setSelectedPatient(null)}
                className="p-1 hover:bg-slate-200 rounded-full transition-colors cursor-pointer border-none bg-transparent"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Patient mini overview stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <strong className="text-[10px] uppercase text-dark-muted block tracking-wider">Ad Soyad</strong>
                  <span className="text-sm font-semibold text-slate-800">{selectedPatient.name}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <strong className="text-[10px] uppercase text-dark-muted block tracking-wider">TC Kimlik</strong>
                  <span className="text-sm font-semibold text-slate-800">{selectedPatient.tc}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <strong className="text-[10px] uppercase text-dark-muted block tracking-wider">Yaş / Cinsiyet</strong>
                  <span className="text-sm font-semibold text-slate-800">
                    {new Date().getFullYear() - new Date(selectedPatient.dob).getFullYear()} Yaş / {selectedPatient.gender}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <strong className="text-[10px] uppercase text-dark-muted block tracking-wider">Kan Grubu</strong>
                  <span className="text-sm font-bold text-rose-600">{selectedPatient.bloodType}</span>
                </div>
              </div>

              {/* Tab navigation */}
              <div className="flex border-b border-slate-200">
                <button 
                  onClick={() => setModalTab('records')}
                  className={`flex-1 text-center py-2.5 font-semibold text-sm border-b-2 transition-colors cursor-pointer bg-transparent ${
                    modalTab === 'records' ? 'text-primary border-primary' : 'text-dark-muted border-transparent hover:text-primary'
                  }`}
                >
                  Geçmiş Tanı & Reçeteler
                </button>
                <button 
                  onClick={() => setModalTab('add')}
                  className={`flex-1 text-center py-2.5 font-semibold text-sm border-b-2 transition-colors cursor-pointer bg-transparent ${
                    modalTab === 'add' ? 'text-primary border-primary' : 'text-dark-muted border-transparent hover:text-primary'
                  }`}
                >
                  + Yeni Tanı/Reçete Girişi
                </button>
              </div>

              {/* Modal TAB: Records list */}
              {modalTab === 'records' && (
                <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-2">
                  {patientRecords.length === 0 ? (
                    <div className="py-12 text-center text-dark-muted space-y-2">
                      <FileWarning className="h-10 w-10 mx-auto text-slate-300" />
                      <p>Bu hastaya ait geçmiş tanı kaydı bulunamadı.</p>
                    </div>
                  ) : (
                    patientRecords
                      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((rec) => (
                        <div key={rec.id} className="p-4 bg-slate-50 border-l-4 border-secondary rounded-xl text-left space-y-2">
                          <div className="flex justify-between items-center text-xs">
                             <span className="font-bold text-slate-500">{formatDate(rec.date)}</span>
                            <span className="font-bold text-primary">{rec.doctorName} ({rec.clinic})</span>
                          </div>
                          <div className="font-bold text-sm text-slate-800">Tanı: {rec.diagnosis}</div>
                          <div className="px-3 py-1.5 bg-sky-100 text-sky-800 rounded-lg font-mono text-xs">
                            Reçete: {rec.prescription}
                          </div>
                          {rec.notes && (
                            <div className="text-xs text-dark-muted leading-relaxed">
                              Notlar: {rec.notes}
                            </div>
                          )}
                        </div>
                      ))
                  )}
                </div>
              )}

              {/* Modal TAB: Add Record */}
              {modalTab === 'add' && (
                <form onSubmit={handleNewRecordSubmit} className="space-y-4 text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-dark">Poliklinik</label>
                      <input 
                        type="text" 
                        value={addRecClinic} 
                        onChange={(e) => setAddRecClinic(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-dark">Hekim Adı</label>
                      <input 
                        type="text" 
                        value={addRecDoctor} 
                        onChange={(e) => setAddRecDoctor(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-dark">Tanı / Teşhis</label>
                    <input 
                      type="text" 
                      value={addRecDiagnosis}
                      onChange={(e) => setAddRecDiagnosis(e.target.value)}
                      placeholder="Örn: Akut Faranjit, Hipertansiyon, Grip" 
                      required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-dark">Yazılacak Reçete (İlaçlar)</label>
                    <textarea 
                      rows={2} 
                      value={addRecPrescription}
                      onChange={(e) => setAddRecPrescription(e.target.value)}
                      placeholder="Örn: Parol 500mg Tb (2x1), Augmentin 1g Tb (2x1)" 
                      required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white text-sm resize-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-dark">Doktor Notu / Kontrol Önerileri</label>
                    <textarea 
                      rows={2} 
                      value={addRecNotes}
                      onChange={(e) => setAddRecNotes(e.target.value)}
                      placeholder="Hastanın dinlenmesi gereken gün, yeme-içme tavsiyeleri vb..." 
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white text-sm resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setModalTab('records')}
                      className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 text-xs font-bold cursor-pointer bg-transparent"
                    >
                      Geri Dön
                    </button>
                    <button 
                      type="submit" 
                      className="px-4 py-2 bg-primary text-white font-bold rounded-xl hover:bg-primary-light text-xs cursor-pointer border-none shadow-sm"
                    >
                      Geçmişe Kaydet
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
