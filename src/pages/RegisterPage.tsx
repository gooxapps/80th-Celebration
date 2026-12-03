import React, { useState } from 'react';
import { Guest } from '../types';
import { InvitationCard } from '../components/InvitationCard';
import { User, Phone, Mail, CheckCircle2, AlertTriangle, ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RegisterPageProps {
  onRegistered: (guest: Guest) => void;
  setCurrentTab: (tab: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onRegistered, setCurrentTab }) => {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState('');
  const [registeredGuest, setRegisteredGuest] = useState<Guest | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setDuplicateWarning('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!phoneNumber.trim()) {
      setErrorMsg('Please enter your phone number.');
      return;
    }

    if (email.trim() && !email.includes('@')) {
      setErrorMsg('Please enter a valid email address or leave the email field blank.');
      return;
    }

    try {
      setLoading(true);

      // Check duplicate first
      const dupRes = await fetch('/api/guests/check-duplicate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, phone_number: phoneNumber })
      });
      const dupData = await dupRes.json();

      if (dupData.duplicate) {
        setDuplicateWarning("An invitation may already exist for this exact name and phone number. Please check your details if this was accidental.");
      }

      // Register
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, phone_number: phoneNumber, email })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      setRegisteredGuest(data.guest);
      onRegistered(data.guest);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });

    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071328] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Button */}
        <button
          onClick={() => setCurrentTab('home')}
          className="flex items-center space-x-2 text-amber-300 hover:text-amber-400 mb-6 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        {!registeredGuest ? (
          <div className="bg-gradient-to-br from-[#0c1f3f] via-[#071328] to-[#040d1e] border-2 border-amber-400/40 rounded-3xl shadow-2xl p-6 sm:p-12 relative overflow-hidden">
            
            {/* Top decorative gradient glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="text-center max-w-xl mx-auto mb-10">
              <div className="inline-flex items-center space-x-2 bg-amber-500/20 border border-amber-400/40 px-4 py-1.5 rounded-full text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Guest Registration System</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-amber-400 mb-3">
                Register for Your Invitation
              </h1>
              <p className="text-gray-300 text-sm leading-relaxed">
                Secure your personalized invitation pass for the 80th Birthday Celebration of Mum E. O. Dada. Please enter your details below.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 bg-red-950/80 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {duplicateWarning && (
              <div className="mb-6 p-4 bg-amber-950/80 border border-amber-500/50 rounded-xl text-amber-200 text-sm flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <span>{duplicateWarning}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 max-w-xl mx-auto">
              
              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <User className="w-5 h-5 text-amber-400/70" />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adeola Johnson"
                    className="w-full pl-12 pr-4 py-3.5 bg-black/40 border border-amber-400/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-sm sm:text-base font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">
                  Phone Number <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <Phone className="w-5 h-5 text-amber-400/70" />
                  </div>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 08038008700"
                    className="w-full pl-12 pr-4 py-3.5 bg-black/40 border border-amber-400/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-sm sm:text-base font-medium"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1.5">
                  Family members can register using the same phone number.
                </p>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">
                  Email Address <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-5 h-5 text-amber-400/70" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. adeola@gmail.com (Optional)"
                    className="w-full pl-12 pr-4 py-3.5 bg-black/40 border border-amber-400/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-sm sm:text-base font-medium"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1.5">
                  Email is optional. Leave blank if you prefer.
                </p>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-[#071328] font-bold rounded-xl shadow-xl transition-all flex items-center justify-center space-x-2 text-lg border border-amber-300"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-[#071328]" />
                      <span>Generating Secure Invitation...</span>
                    </>
                  ) : (
                    <span>Register & Get Invitation</span>
                  )}
                </button>
              </div>

              <p className="text-center text-xs text-gray-400 pt-2">
                🔒 Your information is secure and used solely for event access management.
              </p>

            </form>

          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Success Confirmation Banner */}
            <div className="bg-gradient-to-r from-emerald-950/90 via-[#0a261c] to-[#071328] border-2 border-emerald-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl text-center">
              <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-400 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-emerald-300 mb-2">
                Registration Successful!
              </h2>
              <p className="text-gray-200 text-sm sm:text-base mb-4">
                Thank you, <strong className="text-amber-300">{registeredGuest.full_name}</strong>. Your unique secure invitation pass has been generated.
              </p>
              
              <div className="inline-block bg-black/50 border border-amber-400/50 rounded-2xl p-4 my-2">
                <span className="text-xs text-amber-300 uppercase tracking-widest block mb-1">Your Unique Invitation Code</span>
                <span className="text-2xl sm:text-3xl font-mono font-extrabold text-amber-400 tracking-wider">
                  {registeredGuest.invitation_code}
                </span>
                <span className="text-xs text-gray-300 block mt-1">Valid for 1 Person Only</span>
              </div>
            </div>

            {/* Personalized Invitation Card */}
            <div>
              <div className="text-center mb-4">
                <h3 className="text-xl font-serif font-bold text-amber-300">Your Personalized Digital Invitation</h3>
                <p className="text-xs text-gray-400">Download, print, or save this invitation pass for your entrance at the venue.</p>
              </div>
              <InvitationCard guest={registeredGuest} />
            </div>

            <div className="text-center pt-4">
              <button
                onClick={() => {
                  setRegisteredGuest(null);
                  setFullName('');
                  setPhoneNumber('');
                  setEmail('');
                }}
                className="px-6 py-3 bg-white/10 hover:bg-white/25 text-amber-300 text-sm font-semibold rounded-xl border border-amber-400/30 transition-all"
              >
                Register Another Guest
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
