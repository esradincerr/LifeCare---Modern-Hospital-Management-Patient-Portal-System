// src/pages/Home.tsx — Yeni Nesil Light Bento Tasarımı
import React, { useState, useEffect, useRef } from 'react';
import {
  Stethoscope, Calendar, Users, Award, HeartPulse, ShieldCheck,
  Search, Phone, Mail, MapPin, Send, Heart, Brain, Baby,
  ClipboardList, Eye, UserRound, ChevronLeft, ChevronRight,
  ArrowRight, Zap, Clock, Star, Activity, TrendingUp, CheckCircle2
} from 'lucide-react';
import { db, type Doctor } from '../db/mockDb';
import { useToast } from '../context/ToastContext';

interface HomeProps {
  onQuickBook: (clinic?: string, doctorId?: string) => void;
  onNavigate: (page: string) => void;
}

// ── Animated Counter Hook ─────────────────────────────────────
function useCounter(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

export const Home: React.FC<HomeProps> = ({ onQuickBook, onNavigate }) => {
  const { showToast } = useToast();
  const [clinics, setClinics] = useState<string[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [allDoctors, setAllDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [statsVisible, setStatsVisible] = useState(false);
  const [stats, setStats] = useState({ patients: 15120, doctors: 5, clinics: 5, satisfaction: 98 });

  const [contactName, setContactName]       = useState('');
  const [contactEmail, setContactEmail]     = useState('');
  const [contactPhone, setContactPhone]     = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const statsRef = useRef<HTMLDivElement>(null);

  const cPatients     = useCounter(stats.patients,     2200, statsVisible);
  const cDoctors      = useCounter(stats.doctors,      1200, statsVisible);
  const cClinics      = useCounter(stats.clinics,      1000, statsVisible);
  const cSatisfaction = useCounter(stats.satisfaction, 1500, statsVisible);

  // Carousel slides
  const slides = [
    {
      title:       'İbni Sina Kampüsümüz Randevu Sistemi Aktif',
      subtitle:    'LifeCare Modern Sağlık Yerleşkeleri',
      description: 'En son teknoloji cihazlarla donanmış iki ayrı yerleşkemizden dilediğiniz gün ve saat için randevunuzu çevrimiçi kolayca alabilirsiniz.',
      image:       '/carousel_1.jpg',
      accent:      'from-teal-600 to-emerald-600',
      badge:       '🏥 Yeni Hizmet',
      button1: { text: 'Randevu Al',    action: () => onQuickBook() },
      button2: { text: '📞 508 3 508', action: () => showToast('İletişim Hattı: +90 (212) 555 44 33', 'info') },
    },
    {
      title:       'da Vinci Robotik Cerrahi Sistemi Hizmete Girdi',
      subtitle:    'Hassas ve Yenilikçi Ameliyat Yöntemleri',
      description: 'Daha küçük kesi, daha az ağrı ve hızlı iyileşme süreci sağlayan robotik cerrahi yöntemi hakkında uzman hekimlerimizden bilgi alın.',
      image:       '/carousel_2.webp',
      accent:      'from-blue-600 to-indigo-600',
      badge:       '🤖 Teknoloji',
      button1: { text: 'Birimleri İncele', action: () => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }) },
      button2: { text: 'Hekimlerimiz',    action: () => document.getElementById('doctors-section')?.scrollIntoView({ behavior: 'smooth' }) },
    },
    {
      title:       'Cumartesi Günleri Poliklinik Hizmeti',
      subtitle:    'Esnek Saatlerle Sağlığınız Güvende',
      description: 'Dahiliye, Kardiyoloji ve Göz poliklinikleri hafta içi vakit bulamayanlar için Cumartesi 09:00–13:00 arasında hizmet vermektedir.',
      image:       '/carousel_3.jpg',
      accent:      'from-purple-600 to-pink-600',
      badge:       '📅 Duyuru',
      button1: { text: 'Randevu Oluştur',  action: () => onQuickBook() },
      button2: { text: 'Çalışma Saatleri', action: () => showToast('Cumartesi Poliklinikleri: 09:00–13:00 arasındadır.', 'info') },
    },
  ];

  const [activeSlide, setActiveSlide] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActiveSlide(p => (p + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const clinicsList  = await db.getClinics();
        const doctorsList  = await db.getDoctors();
        const patientsList = await db.getPatients();
        setClinics(clinicsList);
        setAllDoctors(doctorsList);
        setFilteredDoctors(doctorsList);
        setStats({ patients: 15000 + patientsList.length, doctors: doctorsList.length, clinics: clinicsList.length, satisfaction: 98 });
      } catch (err) { console.error(err); }
    };
    loadData();
  }, []);

  const filterDoctors = (clinic: string, query: string) => {
    let docs = allDoctors;
    if (clinic !== 'all') docs = docs.filter(d => d.clinic === clinic);
    if (query.trim()) {
      const q = query.toLowerCase();
      docs = docs.filter(d => d.name.toLowerCase().includes(q) || d.title.toLowerCase().includes(q));
    }
    setFilteredDoctors(docs);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Teşekkürler ${contactName}, mesajınız iletildi!`, 'success');
    setContactName(''); setContactEmail(''); setContactPhone('');
    setContactSubject(''); setContactMessage('');
  };

  const clinicBento = [
    { name: 'Kardiyoloji',     icon: <Heart       className="h-7 w-7" />, bg: 'bg-rose-50',   border: 'border-rose-100',   text: 'text-rose-500',   iconBg: 'bg-rose-100',   desc: 'Kalp sağlığı, koroner yetmezlik ve ritim bozuklukları.',           big: true,  image: '/clinic_1.png' },
    { name: 'Nöroloji',        icon: <Brain       className="h-7 w-7" />, bg: 'bg-violet-50', border: 'border-violet-100', text: 'text-violet-600', iconBg: 'bg-violet-100', desc: 'Beyin, omurilik, sinir ve kas hastalıkları.',                        big: true,  image: '/clinic_2.png' },
    { name: 'Çocuk Sağlığı',  icon: <Baby        className="h-6 w-6" />, bg: 'bg-sky-50',    border: 'border-sky-100',    text: 'text-sky-600',    iconBg: 'bg-sky-100',    desc: 'Pediatrik muayene ve gelişim takibi.',                              big: false, image: '/clinic_3.png' },
    { name: 'Dahiliye',        icon: <ClipboardList className="h-6 w-6" />, bg: 'bg-amber-50', border: 'border-amber-100', text: 'text-amber-600', iconBg: 'bg-amber-100',  desc: 'Sistemik hastalıklar ve genel muayene.',                            big: false, image: '/clinic_4.png' },
    { name: 'Göz Hastalıkları', icon: <Eye        className="h-6 w-6" />, bg: 'bg-teal-50',   border: 'border-teal-100',   text: 'text-teal-600',   iconBg: 'bg-teal-100',   desc: 'Katarakt, glokom ve refraksiyon kusurları.',                        big: false, image: '/clinic_5.png' },
  ];

  return (
    <div className="animate-fade-in">

      {/* ─── HERO — VİDEO ARKA PLANLI ─────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex flex-col justify-center items-center overflow-hidden px-6 sm:px-10 lg:px-20 py-24 text-center">
        {/* Background Video */}
        <video
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        >
          <source src="/hospital_promo.mp4" type="video/mp4" />
        </video>

        {/* Clearer white mask for contrast and readability (more net/opaque video) */}
        <div className="absolute inset-0 bg-white/45 backdrop-blur-[0.5px] bg-gradient-to-b from-white/10 via-white/40 to-[#f8fafc]" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8 flex flex-col items-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-teal-200 bg-white/95 text-teal-700 text-xs font-bold tracking-wider uppercase shadow-sm">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse inline-block" />
            7/24 Aktif · Türkiye'nin Dijital Hastanesi
          </div>

          {/* Heading */}
          <h1 className="text-5xl lg:text-7xl font-black leading-[1.1] tracking-tight text-slate-900 drop-shadow-sm max-w-3xl">
            Sağlığınız İçin{' '}
            <span className="text-neon block sm:inline">Yeni Nesil</span>{' '}
            Sağlık Portalı
          </h1>

          {/* Description */}
          <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl font-semibold drop-shadow-sm">
            Uzman hekim kadrosu, robotik cerrahi teknolojisi ve yapay zeka destekli
            tanı sistemiyle sağlığınızı korumak için buradayız.
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button onClick={() => onQuickBook()} className="btn-neon px-8 py-4 rounded-2xl flex items-center gap-2 text-sm font-bold shadow-lg">
              <Calendar className="h-4 w-4" /> Randevu Al <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="btn-outline-dark px-8 py-4 rounded-2xl text-sm font-bold bg-white/90 shadow-sm"
            >
              Hasta Portalı Girişi
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-6 pt-4 border-t border-slate-200/50 w-full max-w-xl">
            {[
              { icon: <ShieldCheck className="h-4 w-4 text-teal-600" />,   text: 'ISO 9001 Sertifikalı' },
              { icon: <Zap         className="h-4 w-4 text-amber-500" />,  text: 'Anında Randevu' },
              { icon: <Star        className="h-4 w-4 text-violet-500" />, text: '4.9 / 5 Puan' },
            ].map(b => (
              <div key={b.text} className="flex items-center gap-2 text-xs text-slate-650 font-bold">
                {b.icon}<span>{b.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CAROUSEL ─────────────────────────────────────────────── */}
      <section className="px-6 sm:px-10 lg:px-20 mb-0">
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl group shadow-xl select-none" style={{height: '500px'}}>
            {slides.map((slide, idx) => (
              <div key={idx} className={`absolute inset-0 transition-all duration-1000 ease-in-out ${idx === activeSlide ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-105 pointer-events-none'}`}>
                <img src={slide.image} alt={slide.title} className="absolute inset-0 w-full h-full object-cover" style={{filter:'brightness(0.42)'}} />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                <div className={`absolute right-10 top-1/2 -translate-y-1/2 w-72 h-72 bg-gradient-to-br ${slide.accent} rounded-full filter blur-[80px] opacity-20`} />
                <div className="relative z-10 h-full flex items-center px-8 sm:px-16 lg:px-20">
                  <div className="max-w-2xl space-y-5">
                    <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r ${slide.accent} shadow-lg`}>{slide.badge}</span>
                    <p className="text-sm font-semibold text-white/60 uppercase tracking-[0.2em]">{slide.subtitle}</p>
                    <h2 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight drop-shadow-lg">{slide.title}</h2>
                    <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-lg">{slide.description}</p>
                    <div className="flex flex-wrap gap-4 pt-2">
                      <button onClick={slide.button1.action} className={`px-7 py-3 bg-gradient-to-r ${slide.accent} text-white font-bold rounded-2xl hover:-translate-y-1 shadow-xl transition-all cursor-pointer border-none text-sm`}>{slide.button1.text}</button>
                      <button onClick={slide.button2.action} className="px-7 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl hover:-translate-y-1 transition-all cursor-pointer border border-white/20 backdrop-blur-md text-sm">{slide.button2.text}</button>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-6 right-8 text-white/15 font-black text-7xl select-none pointer-events-none leading-none">0{idx + 1}</div>
              </div>
            ))}
            <button onClick={() => setActiveSlide(p => (p - 1 + slides.length) % slides.length)} className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer border border-white/15 backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 z-20 hover:scale-110">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button onClick={() => setActiveSlide(p => (p + 1) % slides.length)} className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer border border-white/15 backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 z-20 hover:scale-110">
              <ChevronRight className="h-6 w-6" />
            </button>
            <div className="absolute bottom-0 left-0 right-0 z-20">
              <div key={activeSlide} className={`h-[3px] bg-gradient-to-r ${slides[activeSlide].accent}`} style={{animation:'slideProgress 6s linear forwards',width:'0%'}} />
            </div>
            <div className="absolute bottom-5 left-0 right-0 flex justify-center gap-2 z-20">
              {slides.map((s, idx) => (
                <button key={idx} onClick={() => setActiveSlide(idx)} className={`h-1.5 rounded-full cursor-pointer transition-all duration-300 border-none ${idx === activeSlide ? `bg-gradient-to-r ${s.accent} w-10` : 'bg-white/30 hover:bg-white/60 w-2'}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────────────────── */}
      <section ref={statsRef} className="py-24 px-6 sm:px-10 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: <Users       className="h-6 w-6 text-teal-600" />,   val: cPatients,     suffix: '+', label: 'Mutlu Hasta',  bg: 'bg-teal-50',   border: 'border-teal-100',   accent: 'text-teal-700' },
              { icon: <Award       className="h-6 w-6 text-blue-600" />,   val: cDoctors,      suffix: '',  label: 'Uzman Hekim', bg: 'bg-blue-50',   border: 'border-blue-100',   accent: 'text-blue-700' },
              { icon: <HeartPulse  className="h-6 w-6 text-violet-600" />, val: cClinics,      suffix: '',  label: 'Tıbbi Birim', bg: 'bg-violet-50', border: 'border-violet-100', accent: 'text-violet-700' },
              { icon: <TrendingUp  className="h-6 w-6 text-amber-600" />,  val: cSatisfaction, suffix: '%', label: 'Memnuniyet',  bg: 'bg-amber-50',  border: 'border-amber-100',  accent: 'text-amber-700' },
            ].map((s) => (
              <div key={s.label} className={`bento-card p-8 ${s.bg} border ${s.border}`}>
                <div className="mb-4">{s.icon}</div>
                <div className={`text-4xl font-black mb-1 ${s.accent}`}>
                  {s.val.toLocaleString('tr-TR')}{s.suffix}
                </div>
                <p className="text-sm text-slate-500 font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BENTO SERVICES ───────────────────────────────────────── */}
      <section id="services-section" className="py-4 px-6 sm:px-10 lg:px-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-teal-600 uppercase tracking-[0.2em]">Tıbbi Birimler</span>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900">
              Uzmanlık <span className="text-neon">Alanlarımız</span>
            </h2>
            <p className="text-slate-500 max-w-lg">
              Branşlarında öncü hekimlerimiz ve son teknoloji cihazlarımızla kapsamlı sağlık hizmeti.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clinicBento.map((c) => (
              <div
                key={c.name}
                onClick={() => { setSelectedClinic(c.name); filterDoctors(c.name, searchQuery); document.getElementById('doctors-section')?.scrollIntoView({behavior:'smooth'}); }}
                className={`bento-card flex flex-col justify-between overflow-hidden cursor-pointer group bg-white border border-slate-200/85 hover:border-teal-300 hover:shadow-xl transition-all duration-300 rounded-3xl`}
              >
                <div className="relative w-full h-48 overflow-hidden shrink-0">
                  {/* Clinic Image - Full bleed cover */}
                  <img
                    src={c.image}
                    alt={c.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Floating Icon */}
                  <div className={`absolute top-4 left-4 w-10 h-10 rounded-xl bg-white/95 backdrop-blur-sm shadow-md flex items-center justify-center ${c.text} border border-slate-100/50`}>
                    {c.icon}
                  </div>
                </div>
                
                <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-extrabold text-slate-800">{c.name}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{c.desc}</p>
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${c.text} group-hover:gap-2 transition-all`}>
                    Randevu Al <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── DOCTORS ──────────────────────────────────────────────── */}
      <section id="doctors-section" className="py-24 px-6 sm:px-10 lg:px-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-3">
              <span className="text-xs font-bold text-teal-600 uppercase tracking-[0.2em]">Kadromuz</span>
              <h2 className="text-4xl lg:text-5xl font-black text-slate-900">
                Uzman <span className="text-neon">Hekimler</span>
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 max-w-lg w-full">
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <input
                  type="text" placeholder="Doktor ara..." value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); filterDoctors(selectedClinic, e.target.value); }}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-teal-100 text-sm transition-all"
                />
              </div>
              <select
                value={selectedClinic}
                onChange={e => { setSelectedClinic(e.target.value); filterDoctors(e.target.value, searchQuery); }}
                className="px-5 py-3 bg-white border border-slate-200 rounded-2xl text-slate-700 focus:border-primary focus:outline-none text-sm cursor-pointer"
              >
                <option value="all">Tüm Birimler</option>
                {clinics.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredDoctors.length === 0 ? (
              <div className="col-span-full py-20 text-center text-slate-400 space-y-3">
                <Users className="h-12 w-12 mx-auto text-slate-300" />
                <p>Aramanızla eşleşen hekim bulunamadı.</p>
              </div>
            ) : (
              filteredDoctors.map(doc => (
                <div key={doc.id} className="bento-card group flex flex-col">
                  <div className="h-52 bg-slate-50 flex items-center justify-center relative overflow-hidden shrink-0 border-b border-slate-100">
                    <img
                      src={`/${doc.id}.png`}
                      alt={doc.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 relative z-10"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    {/* Fallback avatar */}
                    <div className="hidden absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 z-10">
                      <UserRound className="h-16 w-16 text-slate-300 group-hover:text-slate-400 transition-colors" />
                    </div>
                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-15" />
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full border border-slate-100 shadow-sm z-20">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" />
                      <span className="text-[9px] font-bold text-slate-600">Aktif</span>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-grow space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">{doc.title}</span>
                      <h4 className="text-sm font-bold text-slate-800 leading-tight mt-0.5">
                        {doc.name.startsWith('Dr. ') ? doc.name.substring(4) : doc.name}
                      </h4>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full self-start">{doc.clinic}</span>
                    <div className="text-[10px] text-slate-400 flex-grow">Hafta İçi: 09:00 – 16:30</div>
                    <button
                      onClick={() => onQuickBook(doc.clinic, doc.id)}
                      className="w-full py-2.5 border border-teal-200 text-teal-700 font-bold rounded-xl hover:bg-teal-50 hover:border-teal-300 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer bg-transparent"
                    >
                      <Calendar className="h-3.5 w-3.5" /> Randevu Al
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>


      {/* ─── WHY US ───────────────────────────────────────────────── */}
      <section className="py-12 px-6 sm:px-10 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="bento-card p-10 lg:p-16 bg-gradient-to-br from-teal-50 via-white to-blue-50 border-teal-100 overflow-hidden relative">
            <div className="absolute -right-20 -top-20 w-80 h-80 bg-teal-100/60 orb" />
            <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-blue-100/50 orb" style={{animationDelay:'2s'}} />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <span className="text-xs font-bold text-teal-600 uppercase tracking-[0.2em]">Neden Biz?</span>
                <h2 className="text-4xl font-black text-slate-900 leading-tight">
                  Modern Tıbbın<br /><span className="text-neon">Gücüyle</span> Yanınızdayız
                </h2>
                <p className="text-slate-500 leading-relaxed">
                  da Vinci Robotik Cerrahi sisteminden AI destekli tanı araçlarına kadar
                  sağlığınızı korumak için en ileri teknolojileri kullanıyoruz.
                </p>
                <button onClick={() => onQuickBook()} className="btn-neon px-8 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 w-fit">
                  Hemen Başla <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: <Zap         className="h-5 w-5 text-amber-500" />,  title: 'Hızlı Tanı',    desc: 'AI destekli 15 dk sonuç', bg: 'bg-amber-50',  border: 'border-amber-100' },
                  { icon: <ShieldCheck className="h-5 w-5 text-teal-600" />,   title: 'Güvenli',       desc: 'KVKK uyumlu veri',       bg: 'bg-teal-50',   border: 'border-teal-100' },
                  { icon: <Clock       className="h-5 w-5 text-blue-500" />,   title: '7/24 Destek',   desc: 'Kesintisiz acil hat',    bg: 'bg-blue-50',   border: 'border-blue-100' },
                  { icon: <Star        className="h-5 w-5 text-violet-500" />, title: 'Top Hekimler',  desc: '25+ yıl deneyim',       bg: 'bg-violet-50', border: 'border-violet-100' },
                ].map(f => (
                  <div key={f.title} className={`${f.bg} border ${f.border} rounded-2xl p-4 space-y-2`}>
                    <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center shadow-sm">{f.icon}</div>
                    <p className="text-sm font-bold text-slate-800">{f.title}</p>
                    <p className="text-xs text-slate-500">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CONTACT ──────────────────────────────────────────────── */}
      <section id="contact-section" className="py-24 px-6 sm:px-10 lg:px-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-teal-600 uppercase tracking-[0.2em]">İletişim</span>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900">
              Bize <span className="text-neon">Ulaşın</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-6">
            {/* Left info card */}
            <div className="bento-card p-8 bg-gradient-to-br from-teal-50 to-blue-50 border-teal-100 flex flex-col justify-between space-y-8">
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800">İletişim Bilgileri</h3>
                {[
                  { icon: <Phone  className="h-5 w-5 text-teal-600" />,   label: 'Telefon', val: '+90 (212) 555 44 33',                bg: 'bg-teal-50',   border: 'border-teal-100' },
                  { icon: <Mail   className="h-5 w-5 text-blue-500" />,   label: 'E-posta', val: 'info@lifecarehospital.com',          bg: 'bg-blue-50',   border: 'border-blue-100' },
                  { icon: <MapPin className="h-5 w-5 text-violet-500" />, label: 'Adres',   val: 'Sağlık Cad. No:34, Şişli / İstanbul', bg: 'bg-violet-50', border: 'border-violet-100' },
                ].map(i => (
                  <div key={i.label} className="flex items-center gap-4">
                    <div className={`w-11 h-11 rounded-2xl ${i.bg} border ${i.border} flex items-center justify-center shrink-0`}>{i.icon}</div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{i.label}</p>
                      <p className="text-sm font-semibold text-slate-800">{i.val}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="h-48 rounded-2xl overflow-hidden border border-slate-200">
                <iframe
                  title="map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3008.26126601446!2d28.9856557!3d41.059437!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab61db07817eb%3A0xe54e60b24058d927!2zxZ9pxZ9saSwgSXN0YW5idWw!5e0!3m2!1str!2str!4v1700000000000!5m2!1str!2str"
                  className="w-full h-full border-none"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Right form */}
            <div className="bento-card p-8 space-y-6">
              <h3 className="text-xl font-bold text-slate-800">Mesaj Gönderin</h3>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <input
                  type="text" value={contactName} onChange={e => setContactName(e.target.value)}
                  placeholder="Adınız Soyadınız" required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-teal-100 text-sm transition-all"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="E-posta Adresiniz" required className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-none text-sm transition-all" />
                  <input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="Telefon Numaranız" required className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-none text-sm transition-all" />
                </div>
                <input type="text" value={contactSubject} onChange={e => setContactSubject(e.target.value)} placeholder="Konu" required className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-none text-sm transition-all" />
                <textarea
                  rows={4} value={contactMessage} onChange={e => setContactMessage(e.target.value)}
                  placeholder="Mesajınız..." required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-none text-sm transition-all resize-none"
                />
                <button type="submit" className="btn-neon w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 text-sm">
                  <Send className="h-4 w-4" /> Gönder
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
