export interface Guest {
  id: string;
  full_name: string;
  phone_number: string;
  email?: string;
  invitation_code: string;
  status: 'Registered' | 'Revoked' | 'VIP';
  checked_in: boolean;
  checked_in_at?: string | null;
  created_at: string;
}

export interface EventSettings {
  eventName: string;
  honoreeName: string;
  subtitle: string;
  date: string;
  time: string;
  venue: string;
  dressCode: string;
  rsvp: string;
  description: string;
}

export interface DashboardStats {
  total: number;
  checked_in_count: number;
  not_checked_in_count: number;
  guests: Guest[];
}
