// Menu and footer links, in content order (SITE_RULES 5.13). Every service and location page appears once.
import { getLocations, getServices } from './content';

export type NavLink = { href: string; label: string; note?: string };

export async function navLinks(): Promise<{ services: NavLink[]; areas: NavLink[] }> {
  const [services, locations] = await Promise.all([getServices(), getLocations()]);
  return {
    services: services.filter((s) => s.data.inNav).map((s) => ({ href: `/services/${s.id}`, label: s.data.navLabel ?? s.data.name, note: s.data.kicker })),
    areas: locations.filter((l) => l.data.inNav).map((l) => ({ href: `/locations/${l.id}`, label: l.data.name })),
  };
}
