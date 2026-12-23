export type IconKey =
  | "calendar"
  | "check"
  | "users"
  | "clock"
  | "file"
  | "timer"
  | "workshop"
  | "package";

export type NavChild = { href: string; label: string };

/** Een item met `children` is een uitklapbare groep (zonder eigen pagina). */
export type NavLink = { href: string; label: string; icon: IconKey; children?: NavChild[] };

export const ADMIN_NAV: NavLink[] = [
  { href: "/rooster", label: "Rooster", icon: "calendar" },
  { href: "/inklokken", label: "Inklokken", icon: "timer" },
  { href: "/medewerkers", label: "Medewerkers", icon: "users" },
  { href: "/uren", label: "Uren", icon: "clock" },
  { href: "/pakfouten", label: "Pakfouten", icon: "package" },
  { href: "/workshops", label: "Workshops", icon: "workshop" },
];

export const STAFF_NAV: NavLink[] = [
  { href: "/mijn-rooster", label: "Mijn rooster", icon: "calendar" },
  { href: "/mijn-inklok", label: "Inklokken", icon: "timer" },
  { href: "/mijn-uren", label: "Mijn uren", icon: "clock" },
  { href: "/mijn-pakfouten", label: "Pakfouten", icon: "package" },
  { href: "/verlof", label: "Verlof", icon: "file" },
];
