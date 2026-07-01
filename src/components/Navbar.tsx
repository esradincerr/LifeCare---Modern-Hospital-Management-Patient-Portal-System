// src/components/Navbar.tsx
import React, { useState, useEffect } from 'react';
import { Activity, Menu, User, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentTab: string;
  onChangeTab: (tab: string) => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onChangeTab, onScrollToSection }) => {
  const { currentUser, userRole, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  // Track scrolling to toggle header styles
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scrollspy to dynamically update active section
  useEffect(() => {
    if (currentTab !== 'home') return;

    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY + 120; // navbar offset
      const servicesEl = document.getElementById('services-section');
      const doctorsEl = document.getElementById('doctors-section');
      const contactEl = document.getElementById('contact-section');

      if (contactEl && scrollPosition >= contactEl.offsetTop) {
        setActiveSection('contact');
      } else if (doctorsEl && scrollPosition >= doctorsEl.offsetTop) {
        setActiveSection('doctors');
      } else if (servicesEl && scrollPosition >= servicesEl.offsetTop) {
        setActiveSection('services');
      } else {
        setActiveSection('home');
      }
    };

    window.addEventListener('scroll', handleScrollSpy);
    handleScrollSpy(); // initial check
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [currentTab]);

  const handleNavClick = (tab: string) => {
    onChangeTab(tab);
    setMobileMenuOpen(false);
  };

  const handleHomeClick = () => {
    onChangeTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveSection('home');
    setMobileMenuOpen(false);
  };

  const handleScrollClick = (sectionId: string, sectionKey: string) => {
    onScrollToSection(sectionId);
    setActiveSection(sectionKey);
    setMobileMenuOpen(false);
  };

  // Nav link style generator
  const linkClass = (active: boolean) => {
    if (active) return 'text-sm font-bold text-teal-600 border-b-2 border-teal-600 pb-1 cursor-pointer transition-colors';
    
    // Inactive link styling
    return scrolled
      ? 'text-sm font-semibold text-slate-500 hover:text-slate-900 pb-1 cursor-pointer transition-colors'
      : 'text-sm font-semibold text-white/90 hover:text-white pb-1 cursor-pointer transition-colors';
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 border-b border-slate-200 shadow-sm py-3'
          : 'bg-black/25 backdrop-blur-sm border-b border-white/10 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">

        {/* Logo */}
        <button onClick={handleHomeClick} className="flex items-center gap-2.5 cursor-pointer border-none bg-transparent group">
          <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center group-hover:bg-teal-500/20 transition-all">
            <Activity className="h-5 w-5 text-teal-450 text-teal-500" />
          </div>
          <span className={`text-xl font-black transition-colors ${scrolled ? 'text-teal-600' : 'text-white'}`}>
            LifeCare
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:block">
          <ul className="flex items-center gap-8 list-none m-0 p-0">
            {(!currentUser || userRole === 'patient') && (
              <>
                <li>
                  <button 
                    onClick={handleHomeClick} 
                    className={linkClass(currentTab === 'home' && activeSection === 'home')}
                  >
                    Ana Sayfa
                  </button>
                </li>
                {currentTab === 'home' && (
                  <>
                    <li>
                      <button 
                        onClick={() => handleScrollClick('services-section', 'services')} 
                        className={linkClass(activeSection === 'services')}
                      >
                        Hizmetler
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => handleScrollClick('doctors-section', 'doctors')} 
                        className={linkClass(activeSection === 'doctors')}
                      >
                        Doktorlar
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => handleScrollClick('contact-section', 'contact')} 
                        className={linkClass(activeSection === 'contact')}
                      >
                        İletişim
                      </button>
                    </li>
                  </>
                )}
              </>
            )}
            {currentUser && (
              <li>
                <button
                  onClick={() => handleNavClick(userRole === 'patient' ? 'patient-dashboard' : 'admin-dashboard')}
                  className={linkClass(currentTab.includes('dashboard'))}
                >
                  {userRole === 'patient' ? 'Hasta Portalı' : 'Yönetim Paneli'}
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-4">
              <span className={`text-sm font-semibold flex items-center gap-1.5 ${userRole === 'admin' ? 'text-blue-500' : 'text-teal-500'}`}>
                {userRole === 'admin' ? <ShieldCheck className="h-4 w-4" /> : <User className="h-4 w-4" />}
                {currentUser.name}
              </span>
              <button 
                onClick={logout} 
                className={`px-5 py-2 rounded-2xl text-sm font-bold transition-all ${
                  scrolled 
                    ? 'btn-outline-dark' 
                    : 'border border-white/30 text-white hover:bg-white/10'
                }`}
              >
                Çıkış Yap
              </button>
            </div>
          ) : (
            <>
              <button 
                onClick={() => handleNavClick('login')} 
                className={`px-5 py-2 rounded-2xl text-sm font-bold transition-all ${
                  scrolled 
                    ? 'btn-outline-dark' 
                    : 'border border-white/30 text-white hover:bg-white/10'
                }`}
              >
                Giriş Yap
              </button>
              <button onClick={() => onChangeTab('register')} className="btn-neon px-5 py-2 rounded-2xl text-sm font-bold">
                Kayıt Ol
              </button>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          className={`md:hidden p-2 cursor-pointer border-none bg-transparent ${scrolled ? 'text-slate-600' : 'text-white'}`}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-5 flex flex-col gap-5 shadow-lg">
          <ul className="flex flex-col gap-3 list-none p-0 m-0">
            {(!currentUser || userRole === 'patient') && (
              <>
                <li>
                  <button onClick={handleHomeClick} className="w-full text-left text-slate-700 hover:text-teal-600 font-semibold py-1 border-none bg-transparent">
                    Ana Sayfa
                  </button>
                </li>
                {currentTab === 'home' && (
                  <>
                    <li>
                      <button onClick={() => handleScrollClick('services-section', 'services')} className="w-full text-left text-slate-600 hover:text-teal-600 font-medium py-1 border-none bg-transparent">
                        Hizmetler
                      </button>
                    </li>
                    <li>
                      <button onClick={() => handleScrollClick('doctors-section', 'doctors')} className="w-full text-left text-slate-600 hover:text-teal-600 font-medium py-1 border-none bg-transparent">
                        Doktorlar
                      </button>
                    </li>
                    <li>
                      <button onClick={() => handleScrollClick('contact-section', 'contact')} className="w-full text-left text-slate-600 hover:text-teal-600 font-medium py-1 border-none bg-transparent">
                        İletişim
                      </button>
                    </li>
                  </>
                )}
              </>
            )}
            {currentUser && (
              <li>
                <button onClick={() => handleNavClick(userRole === 'patient' ? 'patient-dashboard' : 'admin-dashboard')} className="w-full text-left text-slate-700 hover:text-teal-600 font-semibold py-1 border-none bg-transparent">
                  {userRole === 'patient' ? 'Hasta Portalı' : 'Yönetim Paneli'}
                </button>
              </li>
            )}
          </ul>
          <div className="border-t border-slate-100 pt-4 flex flex-col gap-2">
            {currentUser ? (
              <>
                <span className="text-sm font-semibold text-teal-600 px-1">{currentUser.name}</span>
                <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="btn-outline-dark w-full py-2.5 rounded-xl font-bold text-sm">
                  Çıkış Yap
                </button>
              </>
            ) : (
              <>
                <button onClick={() => handleNavClick('login')} className="btn-outline-dark w-full py-2.5 rounded-xl font-bold text-sm">
                  Giriş Yap
                </button>
                <button onClick={() => handleNavClick('register')} className="btn-neon w-full py-2.5 rounded-xl font-bold text-sm">
                  Kayıt Ol
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
