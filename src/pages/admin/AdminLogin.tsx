import React, { useState } from 'react';
import { Lock, ArrowLeft, ShieldCheck, Loader2, AlertTriangle } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  setCurrentTab: (tab: string) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, setCurrentTab }) => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      setLoading(true);
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid password');
      }
      onLoginSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Default password is "admin".');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071328] text-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-gradient-to-br from-[#0c1f3f] to-[#071328] p-8 rounded-3xl border border-amber-400/40 shadow-2xl relative">
        
        <button
          onClick={() => setCurrentTab('home')}
          className="flex items-center space-x-2 text-amber-300 hover:text-amber-400 text-xs font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="text-center">
          <div className="w-16 h-16 bg-amber-500/20 border border-amber-400 text-amber-300 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-400">
            Admin Portal Access
          </h2>
          <p className="text-xs text-gray-300 mt-2">
            Authorized event organizers and coordinators only.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-red-200 text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">
              Administrator Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password (default: admin)"
              className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 text-sm font-medium"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Hint: Default password is <code className="text-amber-300">admin</code> (can be updated in settings).
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-[#071328] font-bold rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 border border-amber-300"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Login to Dashboard</span>}
          </button>
        </form>

        <div className="pt-4 border-t border-white/10 text-center text-xs text-gray-400 flex items-center justify-center space-x-1">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Secure AES Session Protected</span>
        </div>

      </div>
    </div>
  );
};
