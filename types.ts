export type Tenant = {
  id: string; slug: string; name: string; tagline: string; description: string;
  address: string; phone: string; timezone: string; accent: string; heroImage: string;
  logoText: string; mode: 'preview' | 'live'; openingHours: Record<string, string>;
  services: Service[]; resources: { id: string; name: string }[];
  gallery: string[];
};
export type Service = {
  id: string; name: string; description: string; durationMinutes: number;
  bufferMinutes: number; priceFrom: number; category: string;
};
export type BookingDraft = {
  serviceId: string; date: string; time: string; name: string; phone: string; car: string;
};
export type Booking = BookingDraft & {
  id: string; tenantId: string; status: 'pending'|'confirmed'|'arrived'|'completed'|'cancelled';
  createdAt: string; demo: boolean;
};
