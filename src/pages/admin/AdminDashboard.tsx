import React, { useState, useEffect } from 'react';
import { Guest, EventSettings } from '../../types';
import { 
  Users, CheckCircle2, Clock, ShieldCheck, Search, Download, RefreshCw, 
  Settings, LogOut, Trash2, Edit, QrCode, Check, X, AlertTriangle, ChevronRight, BarChart3, Eye
} from 'lucide-react';
import { InvitationCard } from '../../components/InvitationCard';

interface AdminDashboardProps {
  onLogout: () => void;
  setCurrentTab: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout, setCurrentTab }) => {
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'guests' | 'checkin' | 'settings'>('dashboard');
  
  const [guests, setGuests] = useState<Guest[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [checkedInCount, setCheckedInCount] = useState(0);
  const [notCheckedInCount, setNotCheckedInCount] = useState(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChecked, setFilterChecked] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Check-in state
  const [checkinCode, setCheckinCode] = useState('');
  const [checkinResult, setCheckinResult] = useState<any>(null);

  // Edit Guest Modal state
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [viewingInvitationGuest, setViewingInvitationGuest] = useState<Guest | null>(null);

  // Settings state
  const [settings, setSettings] = useState<EventSettings & { adminPassword?: string }>({
    eventName: "80th Birthday Celebration of Mum E. O. Dada",
    honoreeName: "Mum E. O. Dada",
    subtitle: "A Life of Grace, Love and Impact",
    date: "Saturday, 26th December, 2026",
    time: "12:00 Noon",
    venue: "NUT Events Hall, Adjacent to Oluyole Police Station, Off Town Planning, Ring Road, Ibadan",
    dressCode: "White attire with any shade of blue as headgear (gele) or cap.",
    rsvp: "08038008700, 08038186010",
    description: "Join us as we celebrate 80 glorious years...",
    adminPassword: "admin"
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      let url = `/api/guests?search=${encodeURIComponent(searchQuery)}`;
      if (filterChecked !== '') url += `&checked_in=${filterChecked}`;
      if (filterStatus !== '') url += `&status=${filterStatus}`;

      const res = await fetch(url);
      const data = await res.json();
      setGuests(data.guests || []);
      setTotalCount(data.total || 0);
      setCheckedInCount(data.checked_in_count || 0);
      setNotCheckedInCount(data.not_checked_in_count || 0);

      // fetch settings
      const sRes = await fetch('/api/settings');
      const sData = await sRes.json();
      setSettings(sData);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [searchQuery, filterChecked, filterStatus]);

  const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkinCode.trim()) return;
    setErrorMsg('');
    setCheckinResult(null);

    try {
      const res = await fetch('/api/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: checkinCode.trim() })
      });
      const data = await res.json();
      setCheckinResult(data);
      if (data.success || data.alreadyCheckedIn) {
        fetchDashboardData();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Check-in failed');
    }
  };

  const handleToggleCheckIn = async (guest: Guest) => {
    try {
      const res = await fetch(`/api/guests/${guest.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checked_in: !guest.checked_in })
      });
      const data = await res.json();
      if (data.success) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error toggling check-in:', err);
    }
  };

  const handleRegenerateCode = async (guest: Guest) => {
    if (!confirm(`Are you sure you want to regenerate invitation code for ${guest.full_name}? The old code will be invalidated.`)) return;
    try {
      const res = await fetch(`/api/guests/${guest.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ regenerate_code: true })
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`New code generated: ${data.guest.invitation_code}`);
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error regenerating code:', err);
    }
  };

  const handleDeleteGuest = async (id: string) => {
    if (!confirm('Are you sure you want to delete this guest registration?')) return;
    try {
      const res = await fetch(`/api/guests/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error deleting guest:', err);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg('Event settings updated successfully!');
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Error updating settings:', err);
    }
  };

  const handleSaveEditedGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuest) return;
    try {
      const res = await fetch(`/api/guests/${editingGuest.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: editingGuest.full_name,
          phone_number: editingGuest.phone_number,
          email: editingGuest.email,
          status: editingGuest.status
        })
      });
      const data = await res.json();
      if (data.success) {
        setEditingGuest(null);
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error updating guest:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#071328] text-white flex flex-col md:flex-row">
      
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-[#050e1c] border-r border-amber-500/20 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-amber-500 text-[#050e1c] flex items-center justify-center font-bold">
              👑
            </div>
            <div>
              <h2 className="font-serif font-bold text-amber-300 text-sm">Mum Dada 80th</h2>
              <p className="text-[11px] text-gray-400">Admin Control Panel</p>
            </div>
          </div>

          <nav className="space-y-2 text-sm font-medium">
            <button
              onClick={() => setActiveSubTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                activeSubTab === 'dashboard' ? 'bg-amber-500 text-[#071328] font-bold shadow' : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveSubTab('guests')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                activeSubTab === 'guests' ? 'bg-amber-500 text-[#071328] font-bold shadow' : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Guest Management</span>
            </button>

            <button
              onClick={() => setActiveSubTab('checkin')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                activeSubTab === 'checkin' ? 'bg-amber-500 text-[#071328] font-bold shadow' : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>Check-In System</span>
            </button>

            <button
              onClick={() => setActiveSubTab('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                activeSubTab === 'settings' ? 'bg-amber-500 text-[#071328] font-bold shadow' : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Event Settings</span>
            </button>
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 space-y-3">
          <button
            onClick={() => setCurrentTab('home')}
            className="w-full flex items-center space-x-2 text-xs text-amber-300 hover:text-amber-400 py-2"
          >
            <span>← View Public Website</span>
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-2 text-xs text-red-300 hover:text-red-400 py-2 bg-red-950/40 rounded-lg justify-center border border-red-500/30"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-950 border border-emerald-500 rounded-xl text-emerald-200 text-sm flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Dashboard SubTab */}
        {activeSubTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-400">Admin Dashboard</h1>
                <p className="text-xs text-gray-300">Overview of registrations, attendance check-ins, and guest metrics.</p>
              </div>
              <div className="flex items-center space-x-3">
                <a
                  href="/api/guests/export/csv"
                  download="mum_dada_80th_guests.csv"
                  className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Guest CSV</span>
                </a>
                <button
                  onClick={fetchDashboardData}
                  className="flex items-center space-x-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-amber-300 text-xs font-semibold rounded-xl border border-amber-400/30 transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="bg-gradient-to-br from-blue-900/60 to-blue-950 border border-blue-500/40 rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-blue-200 font-bold">Total Registered</span>
                  <div className="p-3 bg-blue-500/20 rounded-xl text-blue-300">
                    <Users className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-4xl font-extrabold font-serif text-white">{totalCount}</div>
                <p className="text-xs text-blue-300 mt-2">Unique guest registrations</p>
              </div>

              <div className="bg-gradient-to-br from-emerald-900/60 to-emerald-950 border border-emerald-500/40 rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-emerald-200 font-bold">Checked In</span>
                  <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-300">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-4xl font-extrabold font-serif text-white">{checkedInCount}</div>
                <p className="text-xs text-emerald-300 mt-2">Present at venue</p>
              </div>

              <div className="bg-gradient-to-br from-purple-900/60 to-purple-950 border border-purple-500/40 rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-purple-200 font-bold">Invitations Issued</span>
                  <div className="p-3 bg-purple-500/20 rounded-xl text-purple-300">
                    <QrCode className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-4xl font-extrabold font-serif text-white">{totalCount}</div>
                <p className="text-xs text-purple-300 mt-2">Secure codes generated</p>
              </div>

              <div className="bg-gradient-to-br from-amber-900/60 to-amber-950 border border-amber-500/40 rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-amber-200 font-bold">Remaining / Not Arrived</span>
                  <div className="p-3 bg-amber-500/20 rounded-xl text-amber-300">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-4xl font-extrabold font-serif text-white">{notCheckedInCount}</div>
                <p className="text-xs text-amber-300 mt-2">Expected guests</p>
              </div>

            </div>

            {/* Quick Guest Table preview */}
            <div className="bg-[#0c1f3f] border border-amber-400/30 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-serif font-bold text-amber-300">Recent Guest Registrations</h3>
                <button
                  onClick={() => setActiveSubTab('guests')}
                  className="text-xs text-amber-400 hover:underline flex items-center space-x-1"
                >
                  <span>View All Guests</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-amber-300 font-bold">
                      <th className="py-3 px-4">Guest Name</th>
                      <th className="py-3 px-4">Phone Number</th>
                      <th className="py-3 px-4">Invitation Code</th>
                      <th className="py-3 px-4">Check-in Status</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {guests.slice(0, 5).map((g) => (
                      <tr key={g.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">{g.full_name}</td>
                        <td className="py-3 px-4 text-gray-300 font-mono">{g.phone_number}</td>
                        <td className="py-3 px-4 text-amber-400 font-mono font-bold">{g.invitation_code}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            g.checked_in ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                          }`}>
                            {g.checked_in ? 'Checked In' : 'Not Checked In'}
                          </span>
                        </td>
                        <td className="py-3 px-4 flex items-center space-x-2">
                          <button
                            onClick={() => setViewingInvitationGuest(g)}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold"
                          >
                            View Pass
                          </button>
                        </td>
                      </tr>
                    ))}
                    {guests.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-gray-400">No guest records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Guests SubTab */}
        {activeSubTab === 'guests' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-400">Complete Guest List</h1>
                <p className="text-xs text-gray-300">Search, filter, edit, or manage all registered guests.</p>
              </div>
              <a
                href="/api/guests/export/csv"
                download="mum_dada_80th_guests.csv"
                className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </a>
            </div>

            {/* Search & Filters */}
            <div className="bg-[#0c1f3f] border border-amber-400/30 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, code, email..."
                  className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-amber-400/30 rounded-xl text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <select
                  value={filterChecked}
                  onChange={(e) => setFilterChecked(e.target.value)}
                  className="bg-black/40 border border-amber-400/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="">All Check-in Status</option>
                  <option value="true">Checked In Only</option>
                  <option value="false">Not Checked In Only</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-black/40 border border-amber-400/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="">All Statuses</option>
                  <option value="Registered">Registered</option>
                  <option value="Revoked">Revoked</option>
                </select>
              </div>
            </div>

            {/* Guest Table */}
            <div className="bg-[#0c1f3f] border border-amber-400/30 rounded-2xl p-6 shadow-xl overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-amber-300 font-bold">
                    <th className="py-3 px-3">S/N</th>
                    <th className="py-3 px-3">Guest Name</th>
                    <th className="py-3 px-3">Phone</th>
                    <th className="py-3 px-3">Email</th>
                    <th className="py-3 px-3">Invitation Code</th>
                    <th className="py-3 px-3">Check-in</th>
                    <th className="py-3 px-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {guests.map((g, idx) => (
                    <tr key={g.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 text-gray-400">{idx + 1}</td>
                      <td className="py-3 px-3 font-semibold text-white">{g.full_name}</td>
                      <td className="py-3 px-3 text-gray-300 font-mono">{g.phone_number}</td>
                      <td className="py-3 px-3 text-gray-300">{g.email || <span className="text-gray-500 italic">Not provided</span>}</td>
                      <td className="py-3 px-3 text-amber-400 font-mono font-bold">{g.invitation_code}</td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => handleToggleCheckIn(g)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                            g.checked_in 
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-900' 
                              : 'bg-amber-950 text-amber-300 border border-amber-500/50 hover:bg-amber-900'
                          }`}
                        >
                          {g.checked_in ? '✓ Checked In (Click to Undo)' : 'Mark Checked In'}
                        </button>
                      </td>
                      <td className="py-3 px-3 space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setViewingInvitationGuest(g)}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold"
                          title="View Invitation Pass"
                        >
                          <Eye className="w-3.5 h-3.5 inline" />
                        </button>
                        <button
                          onClick={() => setEditingGuest(g)}
                          className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-semibold"
                          title="Edit Guest Details"
                        >
                          <Edit className="w-3.5 h-3.5 inline" />
                        </button>
                        <button
                          onClick={() => handleRegenerateCode(g)}
                          className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-semibold"
                          title="Regenerate Invitation Code"
                        >
                          🔄
                        </button>
                        <button
                          onClick={() => handleDeleteGuest(g.id)}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-semibold"
                          title="Delete Registration"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {guests.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-gray-400">No guests match your search criteria.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* Check-In System SubTab */}
        {activeSubTab === 'checkin' && (
          <div className="space-y-8 max-w-2xl mx-auto">
            <div className="text-center">
              <h1 className="text-3xl font-serif font-bold text-amber-400 mb-2">Event Check-In Terminal</h1>
              <p className="text-xs text-gray-300">Scan or type a guest's invitation code at the venue entrance to check them in.</p>
            </div>

            <div className="bg-[#0c1f3f] border-2 border-amber-400/40 rounded-3xl p-8 shadow-2xl">
              <form onSubmit={handleCheckInSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">
                    Invitation Code / QR Scan Code
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      autoFocus
                      value={checkinCode}
                      onChange={(e) => setCheckinCode(e.target.value.toUpperCase())}
                      placeholder="e.g. DA26K7-Q9F3"
                      className="flex-1 px-4 py-3.5 bg-black/40 border border-amber-400/40 rounded-xl text-white font-mono text-lg font-bold placeholder-gray-500 focus:outline-none focus:border-amber-400 uppercase"
                    />
                    <button
                      type="submit"
                      className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-[#071328] font-bold rounded-xl shadow-lg transition-all text-base border border-amber-300"
                    >
                      Check In
                    </button>
                  </div>
                </div>
              </form>

              {checkinResult && (
                <div className={`mt-6 p-6 rounded-2xl border-2 ${
                  checkinResult.success 
                    ? 'bg-emerald-950/90 border-emerald-500 text-emerald-100' 
                    : checkinResult.alreadyCheckedIn
                    ? 'bg-amber-950/90 border-amber-500 text-amber-100'
                    : 'bg-red-950/90 border-red-500 text-red-100'
                }`}>
                  <div className="flex items-center space-x-3 mb-3">
                    {checkinResult.success ? (
                      <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-8 h-8 text-amber-400" />
                    )}
                    <div>
                      <h3 className="text-lg font-bold">
                        {checkinResult.success ? 'Valid Invitation — Checked In Successfully!' : checkinResult.alreadyCheckedIn ? 'Already Checked In!' : 'Invalid Invitation'}
                      </h3>
                      <p className="text-xs opacity-90">{checkinResult.message}</p>
                    </div>
                  </div>

                  {checkinResult.guest && (
                    <div className="mt-4 pt-4 border-t border-white/20 space-y-1 text-sm">
                      <p><strong>Guest Name:</strong> {checkinResult.guest.full_name}</p>
                      <p><strong>Phone Number:</strong> {checkinResult.guest.phone_number}</p>
                      <p><strong>Invitation Code:</strong> <span className="font-mono text-amber-300 font-bold">{checkinResult.guest.invitation_code}</span></p>
                      {checkinResult.guest.checked_in_at && (
                        <p className="text-xs text-gray-300 pt-1">
                          Checked in at: {new Date(checkinResult.guest.checked_in_at).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings SubTab */}
        {activeSubTab === 'settings' && (
          <div className="space-y-8 max-w-3xl mx-auto">
            <div>
              <h1 className="text-3xl font-serif font-bold text-amber-400 mb-2">Event Settings</h1>
              <p className="text-xs text-gray-300">Manage event information, venue, date, and admin password.</p>
            </div>

            <form onSubmit={handleSaveSettings} className="bg-[#0c1f3f] border border-amber-400/30 rounded-3xl p-8 shadow-xl space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Event Title</label>
                  <input
                    type="text"
                    value={settings.eventName}
                    onChange={(e) => setSettings({ ...settings, eventName: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Honoree Name</label>
                  <input
                    type="text"
                    value={settings.honoreeName}
                    onChange={(e) => setSettings({ ...settings, honoreeName: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Event Subtitle</label>
                <input
                  type="text"
                  value={settings.subtitle}
                  onChange={(e) => setSettings({ ...settings, subtitle: e.target.value })}
                  className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Event Date</label>
                  <input
                    type="text"
                    value={settings.date}
                    onChange={(e) => setSettings({ ...settings, date: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Event Time</label>
                  <input
                    type="text"
                    value={settings.time}
                    onChange={(e) => setSettings({ ...settings, time: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Venue Address</label>
                <textarea
                  rows={2}
                  value={settings.venue}
                  onChange={(e) => setSettings({ ...settings, venue: e.target.value })}
                  className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Dress Code</label>
                <input
                  type="text"
                  value={settings.dressCode}
                  onChange={(e) => setSettings({ ...settings, dressCode: e.target.value })}
                  className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">RSVP Phone Numbers</label>
                  <input
                    type="text"
                    value={settings.rsvp}
                    onChange={(e) => setSettings({ ...settings, rsvp: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">Admin Password</label>
                  <input
                    type="text"
                    value={settings.adminPassword || 'admin'}
                    onChange={(e) => setSettings({ ...settings, adminPassword: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-[#071328] font-bold rounded-xl shadow transition-all border border-amber-300"
              >
                Save Event Settings
              </button>

            </form>
          </div>
        )}

      </main>

      {/* Edit Guest Modal */}
      {editingGuest && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0c1f3f] border border-amber-400 rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
            <h3 className="text-xl font-serif font-bold text-amber-300 mb-4">Edit Guest Details</h3>
            
            <form onSubmit={handleSaveEditedGuest} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingGuest.full_name}
                  onChange={(e) => setEditingGuest({ ...editingGuest, full_name: e.target.value })}
                  className="w-full px-3 py-2.5 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={editingGuest.phone_number}
                  onChange={(e) => setEditingGuest({ ...editingGuest, phone_number: e.target.value })}
                  className="w-full px-3 py-2.5 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={editingGuest.email || ''}
                  onChange={(e) => setEditingGuest({ ...editingGuest, email: e.target.value })}
                  className="w-full px-3 py-2.5 bg-black/40 border border-amber-400/30 rounded-xl text-white text-sm"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-[#071328] font-bold rounded-xl text-sm"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGuest(null)}
                  className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Invitation Pass Modal */}
      {viewingInvitationGuest && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#071328] border-2 border-amber-400 rounded-3xl p-6 max-w-4xl w-full shadow-2xl relative my-8">
            <button
              onClick={() => setViewingInvitationGuest(null)}
              className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center text-lg font-bold"
            >
              ✕
            </button>
            <div className="mb-4 text-center">
              <h3 className="text-xl font-serif font-bold text-amber-300">Guest Invitation Preview</h3>
              <p className="text-xs text-gray-400">Viewing pass for {viewingInvitationGuest.full_name}</p>
            </div>
            <InvitationCard guest={viewingInvitationGuest} />
          </div>
        </div>
      )}

    </div>
  );
};
