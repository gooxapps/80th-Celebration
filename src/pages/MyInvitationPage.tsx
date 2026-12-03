import React, { useState } from 'react';
import { Guest } from '../types';
import { InvitationCard } from '../components/InvitationCard';
import { QrCode, Search, ArrowLeft, AlertTriangle, Loader2 } from 'lucide-react';

interface MyInvitationPageProps {
  lastRegisteredGuest: Guest | null;
  setCurrentTab: (tab: string) => void;
}

export const MyInvitationPage: React.FC<MyInvitationPageProps> = ({ lastRegisteredGuest, setCurrentTab }) => {
  const [codeQuery, setCodeQuery] = useState('');
  const [guest, setGuest] = useState<Guest | null>(lastRegisteredGuest);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!codeQuery.trim()) {
      setErrorMsg('Please enter your invitation code.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`/api/guests/code/${codeQuery.trim()}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invitation code not found.');
      }
      setGuest(data.guest);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invitation code not found. Please check your code.');
      setGuest(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071328] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        <button
          onClick={() => setCurrentTab('home')}
          className="flex items-center space-x-2 text-amber-300 hover:text-amber-400 mb-6 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-2 bg-amber-500/20 border border-amber-400/40 px-4 py-1.5 rounded-full text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
            <QrCode className="w-4 h-4 text-amber-400" />
            <span>Invitation Lookup</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-amber-400 mb-3">
            Find Your Invitation Pass
          </h1>
          <p className="text-gray-300 text-sm">
            Enter your unique invitation code (e.g. DA26K7-Q9F3) to view, download, or print your pass.
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#0c1f3f] via-[#071328] to-[#040d1e] border border-amber-400/30 rounded-2xl p-6 sm:p-8 shadow-xl mb-8 max-w-xl mx-auto">
          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                <Search className="w-5 h-5 text-amber-400" />
              </div>
              <input
                type="text"
                value={codeQuery}
                onChange={(e) => setCodeQuery(e.target.value.toUpperCase())}
                placeholder="Enter Code (e.g. DA26K7-Q9F3)"
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white font-mono placeholder-gray-500 focus:outline-none focus:border-amber-400 uppercase text-sm sm:text-base font-bold"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-[#071328] font-bold rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 shrink-0 border border-amber-300"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Lookup Pass</span>}
            </button>
          </form>

          {errorMsg && (
            <div className="mt-4 p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-red-200 text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {guest ? (
          <div className="space-y-6">
            <div className="text-center">
              <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40">
                ✓ Invitation Pass Verified for {guest.full_name}
              </span>
            </div>
            <InvitationCard guest={guest} />
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400 text-sm">
            Please enter your invitation code above or register if you haven't received one yet.
          </div>
        )}

      </div>
    </div>
  );
};
