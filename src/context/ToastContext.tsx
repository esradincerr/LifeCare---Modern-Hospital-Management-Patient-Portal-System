// src/context/ToastContext.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastContextType {
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        {toasts.map((toast) => {
          let borderColor = '#38bdf8';
          let iconColor   = 'text-sky-600';
          let Icon = Info;
          if (toast.type === 'success') {
            borderColor = '#10b981';
            iconColor   = 'text-emerald-600';
            Icon = CheckCircle;
          } else if (toast.type === 'error') {
            borderColor = '#f43f5e';
            iconColor   = 'text-rose-600';
            Icon = AlertCircle;
          }
          return (
            <div
              key={toast.id}
              className="p-4 rounded-2xl flex items-start gap-3 pointer-events-auto transition-all duration-300 bg-white shadow-xl"
              style={{
                borderLeft: `4px solid ${borderColor}`,
                boxShadow: '0 8px 32px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.06)',
                animation: 'slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards',
              }}
            >
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
              <div className="text-sm font-semibold flex-grow leading-relaxed text-left text-slate-800">
                {toast.message}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-0.5 hover:bg-slate-100 rounded-full transition-colors cursor-pointer border-none bg-transparent self-start"
              >
                <X className="h-4 w-4 text-slate-400 hover:text-slate-700" />
              </button>
            </div>
          );
        })}


      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
