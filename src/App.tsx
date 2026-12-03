import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { RegisterPage } from './pages/RegisterPage';
import { MyInvitationPage } from './pages/MyInvitationPage';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { Guest } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('dada_admin_logged') === 'true';
  });
  const [lastRegisteredGuest, setLastRegisteredGuest] = useState<Guest | null>(() => {
    const saved = localStorage.getItem('dada_last_guest');
    return saved ? JSON.parse(saved) : null;
  });

  const handleRegistered = (guest: Guest) => {
    setLastRegisteredGuest(guest);
    localStorage.setItem('dada_last_guest', JSON.stringify(guest));
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    localStorage.setItem('dada_admin_logged', 'true');
    setCurrentTab('admin-dashboard');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem('dada_admin_logged');
    setCurrentTab('home');
  };

  // Scroll to top on tab change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  const isAdminTab = currentTab.startsWith('admin');

  return (
    <div className="min-h-screen flex flex-col bg-[#071328] font-sans text-white pb-16 md:pb-0">
      
      {!isAdminTab && (
        <Navbar 
          currentTab={currentTab} 
          setCurrentTab={setCurrentTab} 
          isAdminLoggedIn={isAdminLoggedIn} 
        />
      )}

      <main className="flex-grow">
        {currentTab === 'home' && (
          <HomePage setCurrentTab={setCurrentTab} />
        )}

        {currentTab === 'register' && (
          <RegisterPage 
            onRegistered={handleRegistered} 
            setCurrentTab={setCurrentTab} 
          />
        )}

        {currentTab === 'my-invitation' && (
          <MyInvitationPage 
            lastRegisteredGuest={lastRegisteredGuest} 
            setCurrentTab={setCurrentTab} 
          />
        )}

        {currentTab === 'admin-login' && (
          <AdminLogin 
            onLoginSuccess={handleAdminLoginSuccess} 
            setCurrentTab={setCurrentTab} 
          />
        )}

        {currentTab === 'admin-dashboard' && (
          isAdminLoggedIn ? (
            <AdminDashboard 
              onLogout={handleAdminLogout} 
              setCurrentTab={setCurrentTab} 
            />
          ) : (
            <AdminLogin 
              onLoginSuccess={handleAdminLoginSuccess} 
              setCurrentTab={setCurrentTab} 
            />
          )
        )}
      </main>

      {!isAdminTab && <Footer />}

    </div>
  );
}
