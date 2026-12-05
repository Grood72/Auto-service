import graphite from '../tenants/graphite-detailing/business.json';
import urban from '../tenants/urban-garage/business.json';
export type Service={id:string;name:string;description:string;durationMinutes:number;bufferMinutes:number;priceFrom:number;category:string};
export type Tenant={id:string;slug:string;name:string;tagline:string;description:string;address:string;phone:string;timezone:string;accent:string;heroImage:string;logoText:string;mode:'preview'|'live';openingHours:Record<string,string>;services:Service[];resources:{id:string;name:string}[];gallery:string[]};
const tenants:Tenant[]=[graphite as Tenant,urban as Tenant];
export function getTenant(slug:string):Tenant|undefined{return tenants.find(t=>t.slug===slug);}
export function getTenants():Tenant[]{return tenants;}
