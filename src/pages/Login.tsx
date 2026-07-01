// src/pages/Login.tsx
import React, { useState } from 'react';
import { db } from '../db/mockDb';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface LoginProps {
  initialTab?: 'login' | 'register';
  onNavigate: (page: string) => void;
}

export const Login: React.FC<LoginProps> = ({ initialTab = 'login', onNavigate }) => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [loginRole, setLoginRole] = useState<'patient' | 'admin'>('patient');

  // Login form state
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regTc, setRegTc] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regGender, setRegGender] = useState('');
  const [regBlood, setRegBlood] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginRole === 'patient') {
      if (loginId.length !== 11 || isNaN(Number(loginId))) {
        showToast("Geçerli bir TC Kimlik Numarası (11 hane) giriniz.", 'error');
        return;
      }
      const res = await db.loginPatient(loginId, loginPassword);
      if (res.success && res.user && res.role === 'patient') {
        login(res.user, 'patient');
        showToast("Hasta portalına başarıyla giriş yapıldı.", 'success');
        onNavigate('patient-dashboard');
      } else {
        showToast(res.message || "Giriş başarısız.", 'error');
      }
    } else {
      const res = await db.loginAdmin(loginId, loginPassword);
      if (res.success && res.user && res.role === 'admin') {
        login(res.user, 'admin');
        showToast("Yönetim paneline başarıyla giriş yapıldı.", 'success');
        onNavigate('admin-dashboard');
      } else {
        showToast(res.message || "Giriş başarısız.", 'error');
      }
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regTc.length !== 11 || isNaN(Number(regTc))) {
      showToast("TC Kimlik numarası tam 11 rakam olmalıdır.", 'error');
      return;
    }

    const res = await db.registerPatient({
      tc: regTc,
      password: regPassword,
      name: regName,
      email: regEmail,
      phone: regPhone,
      dob: regDob,
      gender: regGender,
      bloodType: regBlood
    });

    if (res.success && res.patient) {
      showToast("Başarıyla kayıt oldunuz! Giriş ekranından portalınıza bağlanabilirsiniz.", 'success');
      setActiveTab('login');
      setLoginRole('patient');
      setLoginId(regTc);
      setLoginPassword('');
    } else {
      showToast(res.message || "Kayıt başarısız.", 'error');
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 animate-fade-in">
      <div className="glass-card p-8 rounded-3xl border border-white/50 shadow-xl space-y-6">
        {/* Tab Headers */}
        <div className="flex border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('login')}
            className={`flex-1 text-center py-3 font-semibold transition-all duration-300 border-b-2 cursor-pointer bg-transparent ${
              activeTab === 'login' ? 'text-primary border-primary' : 'text-dark-muted border-transparent hover:text-primary'
            }`}
          >
            Giriş Yap
          </button>
          <button 
            onClick={() => setActiveTab('register')}
            className={`flex-1 text-center py-3 font-semibold transition-all duration-300 border-b-2 cursor-pointer bg-transparent ${
              activeTab === 'register' ? 'text-primary border-primary' : 'text-dark-muted border-transparent hover:text-primary'
            }`}
          >
            Kayıt Ol
          </button>
        </div>

        {/* LOGIN FORM */}
        {activeTab === 'login' ? (
          <div className="space-y-6 animate-fade-in">
            {/* Role Select */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button 
                onClick={() => setLoginRole('patient')}
                className={`flex-1 text-center py-2 text-sm font-semibold rounded-lg transition-all duration-300 cursor-pointer border-none ${
                  loginRole === 'patient' ? 'bg-white text-primary shadow-sm' : 'text-dark-muted hover:text-primary bg-transparent'
                }`}
              >
                Hasta Girişi
              </button>
              <button 
                onClick={() => setLoginRole('admin')}
                className={`flex-1 text-center py-2 text-sm font-semibold rounded-lg transition-all duration-300 cursor-pointer border-none ${
                  loginRole === 'admin' ? 'bg-white text-primary shadow-sm' : 'text-dark-muted hover:text-primary bg-transparent'
                }`}
              >
                Yönetici/Doktor Girişi
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-dark">
                  {loginRole === 'patient' ? 'TC Kimlik Numarası' : 'Yönetici / Personel Adı'}
                </label>
                <input 
                  type="text" 
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  maxLength={loginRole === 'patient' ? 11 : undefined}
                  placeholder={loginRole === 'patient' ? '11 haneli TC no girin' : 'Kullanıcı adı'} 
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-dark">Şifre</label>
                <input 
                  type="password" 
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Şifrenizi girin" 
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                />
              </div>

              <div className="text-right">
                <button 
                  type="button"
                  onClick={() => showToast("Demo sisteminde şifre sıfırlama aktif değildir. Hasta TC: 11111111111 Şifre: 123 veya Yönetici Kullanıcı Adı: admin Şifre: admin kullanabilirsiniz.", 'info')}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer border-none bg-transparent"
                >
                  Şifremi Unuttum
                </button>
              </div>

              <button 
                type="submit"
                className="w-full py-3.5 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light transition-colors duration-300 shadow-md hover:shadow-lg cursor-pointer border-none"
              >
                Giriş Yap
              </button>
            </form>

            <p className="text-center text-sm text-dark-muted">
              Henüz bir hesabınız yok mu? <strong className="text-primary cursor-pointer hover:underline" onClick={() => setActiveTab('register')}>Kayıt Olun</strong>
            </p>
          </div>
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-left animate-fade-in">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-dark">TC Kimlik Numarası</label>
              <input 
                type="text" 
                value={regTc}
                onChange={(e) => setRegTc(e.target.value)}
                maxLength={11}
                placeholder="11 haneli TC no" 
                required
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-dark">Adınız Soyadınız</label>
              <input 
                type="text" 
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Örn: Ali Yılmaz" 
                required
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-dark">E-posta Adresi</label>
                <input 
                  type="email" 
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="mail@example.com" 
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-dark">Telefon Numarası</label>
                <input 
                  type="tel" 
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="05XX XXX XX XX" 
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
                  value={regDob}
                  onChange={(e) => setRegDob(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-dark">Cinsiyet</label>
                <select 
                  value={regGender}
                  onChange={(e) => setRegGender(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm cursor-pointer text-slate-700 font-medium"
                >
                  <option value="" disabled>Seçin</option>
                  <option value="Erkek">Erkek</option>
                  <option value="Kadın">Kadın</option>
                  <option value="Diğer">Belirtmek İstemiyorum</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-dark">Kan Grubu</label>
                <select 
                  value={regBlood}
                  onChange={(e) => setRegBlood(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm cursor-pointer text-slate-700 font-medium"
                >
                  <option value="" disabled>Seçin</option>
                  <option value="A Rh+">A Rh+</option>
                  <option value="A Rh-">A Rh-</option>
                  <option value="B Rh+">B Rh+</option>
                  <option value="B Rh-">B Rh-</option>
                  <option value="AB Rh+">AB Rh+</option>
                  <option value="AB Rh-">AB Rh-</option>
                  <option value="0 Rh+">0 Rh+</option>
                  <option value="0 Rh-">0 Rh-</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-dark">Şifre</label>
                <input 
                  type="password" 
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  minLength={3}
                  placeholder="En az 3 karakter" 
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary-bg outline-none bg-white transition-all text-sm"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-3.5 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light transition-colors duration-300 shadow-md hover:shadow-lg cursor-pointer border-none mt-2"
            >
              Kayıt Ol
            </button>
            
            <p className="text-center text-sm text-dark-muted mt-2">
              Zaten üye misiniz? <strong className="text-primary cursor-pointer hover:underline" onClick={() => setActiveTab('login')}>Giriş Yapın</strong>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
