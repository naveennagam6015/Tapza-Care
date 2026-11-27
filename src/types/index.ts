
export type ThemeColors = {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  border: string;
};

export type SectionBackground = {
  kind: "color" | "gradient" | "image";
  value: string;
};

export type SectionItem = Record<string, unknown>;

export type HomeSection = {
  id: string;
  type: string;
  background: SectionBackground;
  title?: string;
  items: SectionItem[];
};

export type AppTab = {
  id: string;
  label: string;
  icon: string;
  screen: "home" | "bookings" | "prescriptions" | "profile";
};

export type LayoutConfig = {
  version: number;
  theme: ThemeColors;
  festival?: {
    name: string;
    greeting: string;
    bannerImageUrl: string;
  };
  tabs: AppTab[];
  sections: HomeSection[];
};

export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string;
  feeInr: number;
  languages: string[];
};

export type Slot = {
  id: string;
  doctorId: string;
  startsAt: string;
  endsAt: string;
  available: boolean;
};

export type Booking = {
  id: string;
  doctorId: string;
  slotId: string;
  status: "confirmed";
};

export type Medicine = {
  id: string;
  name: string;
  dose: string;
  days: number;
  timing: ("morning" | "afternoon" | "night")[];
};

export type Prescription = {
  id: string;
  issuedAt: string;
  doctorName: string;
  clinicName: string;
  medicines: Medicine[];
};
