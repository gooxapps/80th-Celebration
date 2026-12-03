import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const GUESTS_FILE = path.join(DATA_DIR, 'guests.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Default Event Settings
const defaultSettings = {
  eventName: "80th Birthday Celebration of Mum E. O. Dada",
  honoreeName: "Mum E. O. Dada",
  subtitle: "A Life of Grace, Love and Impact",
  date: "Saturday, 26th December, 2026",
  time: "12:00 Noon",
  venue: "NUT Events Hall, Adjacent to Oluyole Police Station, Off Town Planning, Ring Road, Ibadan",
  dressCode: "White attire with any shade of blue as headgear (gele) or cap.",
  rsvp: "08038008700, 08038186010",
  description: "Join us as we celebrate 80 glorious years of grace, wisdom, and selfless impact of our beloved mother, grandmother, and matriarch.",
  adminPassword: "admin" // Default admin password
};

if (!fs.existsSync(SETTINGS_FILE)) {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2));
}

// Seed initial guests if empty
if (!fs.existsSync(GUESTS_FILE)) {
  const initialGuests = [
    {
      id: "g_1",
      full_name: "Adeola Johnson",
      phone_number: "08012345678",
      email: "adeola@gmail.com",
      invitation_code: "DA26K7-Q9F3",
      status: "Registered",
      checked_in: false,
      checked_in_at: null,
      created_at: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: "g_2",
      full_name: "Olumide Dada",
      phone_number: "08038008700",
      email: "olumide@dada.org",
      invitation_code: "DA26R2-M8LX",
      status: "Registered",
      checked_in: true,
      checked_in_at: new Date(Date.now() - 3600000).toISOString(),
      created_at: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: "g_3",
      full_name: "Folashade Adebayo",
      phone_number: "08098765432",
      email: "",
      invitation_code: "DA26P9-T4ZW",
      status: "Registered",
      checked_in: false,
      checked_in_at: null,
      created_at: new Date().toISOString()
    }
  ];
  fs.writeFileSync(GUESTS_FILE, JSON.stringify(initialGuests, null, 2));
}

function getGuests() {
  try {
    const data = fs.readFileSync(GUESTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

function saveGuests(guests: any[]) {
  fs.writeFileSync(GUESTS_FILE, JSON.stringify(guests, null, 2));
}

function getSettings() {
  try {
    const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return defaultSettings;
  }
}

function saveSettings(settings: any) {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

// Generate secure random invitation code like DA26K7-Q9F3
function generateInvitationCode(existingGuests: any[]) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // excluding ambiguous chars like 0, O, I, 1
  let code = '';
  let isUnique = false;
  
  while (!isUnique) {
    const part1 = Array.from({length: 4}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const part2 = Array.from({length: 4}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    code = `DA26${part1[0]}${part1[1]}-${part2}`;
    
    isUnique = !existingGuests.some((g: any) => g.invitation_code === code);
  }
  return code;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get('/api/settings', (req, res) => {
    const settings = getSettings();
    // Don't leak admin password in public get settings if needed, or keep safe
    const { adminPassword, ...safeSettings } = settings;
    res.json(safeSettings);
  });

  app.put('/api/settings', (req, res) => {
    const current = getSettings();
    const updated = { ...current, ...req.body };
    saveSettings(updated);
    const { adminPassword, ...safeSettings } = updated;
    res.json({ success: true, settings: safeSettings });
  });

  app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    const settings = getSettings();
    if (password === (settings.adminPassword || "admin")) {
      res.json({ success: true, token: "admin_token_secure_99" });
    } else {
      res.status(401).json({ success: false, message: "Invalid administrator password" });
    }
  });

  app.get('/api/guests', (req, res) => {
    const guests = getGuests();
    const { search, status, checked_in } = req.query;
    
    let filtered = [...guests];
    
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      filtered = filtered.filter((g: any) => 
        g.full_name.toLowerCase().includes(q) ||
        g.phone_number.toLowerCase().includes(q) ||
        (g.email && g.email.toLowerCase().includes(q)) ||
        g.invitation_code.toLowerCase().includes(q)
      );
    }
    
    if (status && typeof status === 'string') {
      filtered = filtered.filter((g: any) => g.status === status);
    }
    
    if (checked_in !== undefined && checked_in !== '') {
      const isChecked = checked_in === 'true';
      filtered = filtered.filter((g: any) => g.checked_in === isChecked);
    }

    // Sort descending by creation date
    filtered.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    res.json({
      total: guests.length,
      checked_in_count: guests.filter((g: any) => g.checked_in).length,
      not_checked_in_count: guests.filter((g: any) => !g.checked_in).length,
      guests: filtered
    });
  });

  // Check potential duplicate (same name + phone)
  app.post('/api/guests/check-duplicate', (req, res) => {
    const { full_name, phone_number } = req.body;
    const guests = getGuests();
    const existing = guests.find((g: any) => 
      g.full_name.trim().toLowerCase() === full_name.trim().toLowerCase() && 
      g.phone_number.trim() === phone_number.trim()
    );
    res.json({ duplicate: !!existing, existingRecord: existing || null });
  });

  // Register Guest
  app.post('/api/register', (req, res) => {
    const { full_name, phone_number, email } = req.body;
    
    if (!full_name || !full_name.trim()) {
      return res.status(400).json({ success: false, message: "Please enter your full name." });
    }
    if (!phone_number || !phone_number.trim()) {
      return res.status(400).json({ success: false, message: "Please enter your phone number." });
    }

    const guests = getGuests();
    const invitation_code = generateInvitationCode(guests);

    const newGuest = {
      id: 'g_' + Date.now() + Math.random().toString(36).substr(2, 4),
      full_name: full_name.trim(),
      phone_number: phone_number.trim(),
      email: email ? email.trim() : "",
      invitation_code,
      status: "Registered",
      checked_in: false,
      checked_in_at: null,
      created_at: new Date().toISOString()
    };

    guests.push(newGuest);
    saveGuests(guests);

    res.json({ success: true, guest: newGuest });
  });

  // Get guest by code
  app.get('/api/guests/code/:code', (req, res) => {
    const { code } = req.params;
    const guests = getGuests();
    const guest = guests.find((g: any) => g.invitation_code.toUpperCase() === code.toUpperCase());
    if (!guest) {
      return res.status(404).json({ success: false, message: "Invitation code not found." });
    }
    res.json({ success: true, guest });
  });

  // Check-in guest by code or QR
  app.post('/api/check-in', (req, res) => {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: "Invitation code is required." });
    }

    const guests = getGuests();
    const index = guests.findIndex((g: any) => g.invitation_code.toUpperCase() === code.trim().toUpperCase());
    
    if (index === -1) {
      return res.status(404).json({ success: false, message: "Invalid invitation code. Guest not found." });
    }

    const guest = guests[index];
    if (guest.status === 'Revoked') {
      return res.status(400).json({ success: false, message: "This invitation has been revoked." });
    }

    if (guest.checked_in) {
      return res.json({ 
        success: false, 
        alreadyCheckedIn: true, 
        message: `Guest already checked in at ${new Date(guest.checked_in_at).toLocaleTimeString()}`,
        guest 
      });
    }

    guests[index].checked_in = true;
    guests[index].checked_in_at = new Date().toISOString();
    saveGuests(guests);

    res.json({ success: true, message: "Guest successfully checked in!", guest: guests[index] });
  });

  // Update guest details / check-in toggle / regenerate code
  app.put('/api/guests/:id', (req, res) => {
    const { id } = req.params;
    const { full_name, phone_number, email, checked_in, status, regenerate_code } = req.body;
    
    const guests = getGuests();
    const index = guests.findIndex((g: any) => g.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: "Guest record not found." });
    }

    let guest = guests[index];
    if (full_name !== undefined) guest.full_name = full_name.trim();
    if (phone_number !== undefined) guest.phone_number = phone_number.trim();
    if (email !== undefined) guest.email = email.trim();
    if (status !== undefined) guest.status = status;
    
    if (checked_in !== undefined) {
      guest.checked_in = checked_in;
      guest.checked_in_at = checked_in ? new Date().toISOString() : null;
    }

    if (regenerate_code) {
      guest.invitation_code = generateInvitationCode(guests);
    }

    guests[index] = guest;
    saveGuests(guests);

    res.json({ success: true, guest });
  });

  // Delete guest record
  app.delete('/api/guests/:id', (req, res) => {
    const { id } = req.params;
    let guests = getGuests();
    const initialLen = guests.length;
    guests = guests.filter((g: any) => g.id !== id);
    if (guests.length === initialLen) {
      return res.status(404).json({ success: false, message: "Guest record not found." });
    }
    saveGuests(guests);
    res.json({ success: true, message: "Guest record deleted successfully." });
  });

  // Export CSV
  app.get('/api/guests/export/csv', (req, res) => {
    const guests = getGuests();
    let csv = "Registration ID,Guest Name,Phone Number,Email,Invitation Code,Status,Checked In,Checked In At,Registration Date\n";
    
    guests.forEach((g: any) => {
      csv += `"${g.id}","${g.full_name}","${g.phone_number}","${g.email || 'Not provided'}","${g.invitation_code}","${g.status}","${g.checked_in ? 'Yes' : 'No'}","${g.checked_in_at ? new Date(g.checked_in_at).toLocaleString() : ''}","${new Date(g.created_at).toLocaleString()}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=mum_dada_80th_guests.csv');
    res.send(csv);
  });

  // Setup Vite middleware
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const PORT = process.env.PORT || 3000;
  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
