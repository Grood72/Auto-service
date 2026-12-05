import { z } from 'zod';
import graphite from '../tenants/graphite-detailing/business.json';
import urban from '../tenants/urban-garage/business.json';

const ServiceSchema = z.object({
  id: z.string(), name: z.string(), description: z.string(),
  durationMinutes: z.number().int().positive(), bufferMinutes: z.number().int().nonnegative(),
  priceFrom: z.number().nonnegative(), category: z.string()
});
const TenantSchema = z.object({
  id: z.string(), slug: z.string(), name: z.string(), tagline: z.string(), description: z.string(),
  address: z.string(), phone: z.string(), timezone: z.string(), accent: z.string(),
  heroImage: z.string(), logoText: z.string(), mode: z.enum(['preview','live']),
  openingHours: z.record(z.string(), z.string()), services: z.array(ServiceSchema),
  resources: z.array(z.object({id:z.string(),name:z.string()})), gallery: z.array(z.string())
});
export const tenants = [TenantSchema.parse(graphite), TenantSchema.parse(urban)];
export function getTenant(slug: string) {
  return tenants.find((tenant) => tenant.slug === slug) ?? tenants[0];
}
