import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useFitCore } from '../context/FitCoreContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authMode, authLoading } = useFitCore();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#090A0B] flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-3">
          <div className="h-6 w-32 rounded bg-white/10 animate-pulse" />
          <div className="h-24 w-full rounded-xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  if (authMode === 'unauthenticated') {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};
