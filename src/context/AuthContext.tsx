import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Patient, Admin } from '../db/mockDb';



interface AuthContextType {
  currentUser: Patient | Admin | null;
  userRole: 'patient' | 'admin' | null;
  login: (userData: Patient | Admin, role: 'patient' | 'admin') => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Patient | Admin | null>(null);
  const [userRole, setUserRole] = useState<'patient' | 'admin' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cachedUser = localStorage.getItem("hms_session_user");
    const cachedRole = localStorage.getItem("hms_session_role");
    
    if (cachedUser && cachedRole) {
      setCurrentUser(JSON.parse(cachedUser));
      setUserRole(cachedRole as 'patient' | 'admin');
    }
    setLoading(false);
  }, []);

  const login = (userData: Patient | Admin, role: 'patient' | 'admin') => {
    setCurrentUser(userData);
    setUserRole(role);
    localStorage.setItem("hms_session_user", JSON.stringify(userData));
    localStorage.setItem("hms_session_role", role);
  };

  const logout = () => {
    setCurrentUser(null);
    setUserRole(null);
    localStorage.removeItem("hms_session_user");
    localStorage.removeItem("hms_session_role");
  };

  return (
    <AuthContext.Provider value={{ currentUser, userRole, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
