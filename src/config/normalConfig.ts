
import { LayoutConfig } from "../types";

export const normalConfig: LayoutConfig = {
  version: 1,

  theme: {
    primary: "#087F72",
    secondary: "#E0F2EF",
    background: "#F6F9F8",
    surface: "#FFFFFF",
    textPrimary: "#18332F",
    textSecondary: "#71817D",
    accent: "#F2A541",
    border: "#E5EAE8",
  },

  tabs: [
    { id: "home", label: "Home", icon: "home", screen: "home" },
    { id: "bookings", label: "Bookings", icon: "calendar", screen: "bookings" },
    { id: "prescriptions", label: "Medicines", icon: "file-text", screen: "prescriptions" },
    { id: "profile", label: "Profile", icon: "user", screen: "profile" },
  ],

  sections: [
    {
      id: "hero",
      type: "hero_banner",
      background: { kind: "gradient", value: "normal" },
      title: "Your Health, Our Priority",
      items: [
        {
          greeting: "Good morning!",
          subtitle: "Care for yourself and your family",
          buttonText: "Book Appointment",
        },
      ],
    },
    {
      id: "categories",
      type: "category_chips",
      background: { kind: "color", value: "#FFFFFF" },
      title: "Explore Healthcare",
      items: [
        { id: "1", name: "Consult", icon: "stethoscope" },
        { id: "2", name: "Lab Tests", icon: "test-tube" },
        { id: "3", name: "Pharmacy", icon: "pill" },
        { id: "4", name: "Vaccines", icon: "syringe" },
      ],
    },
    {
      id: "quick-actions",
      type: "quick_actions",
      background: { kind: "color", value: "#F0F8F6" },
      title: "Quick Access",
      items: [
        { id: "1", name: "Book Doctor", icon: "calendar-plus" },
        { id: "2", name: "Prescriptions", icon: "file-text" },
        { id: "3", name: "Reminders", icon: "bell" },
        { id: "4", name: "Family Care", icon: "users" },
      ],
    },
    {
      id: "services",
      type: "service_grid",
      background: { kind: "color", value: "#FFFFFF" },
      title: "Popular Services",
      items: [
        { id: "1", name: "General Consultation", price: 499, icon: "stethoscope" },
        { id: "2", name: "Blood Test", price: 299, icon: "test-tube" },
        { id: "3", name: "Health Checkup", price: 999, icon: "heart-pulse" },
        { id: "4", name: "Vaccination", price: 399, icon: "syringe" },
      ],
    },
    {
      id: "doctors",
      type: "doctor_carousel",
      background: { kind: "color", value: "#F0F8F6" },
      title: "Recommended Doctors",
      items: [],
    },
    {
      id: "offer",
      type: "offer_strip",
      background: { kind: "color", value: "#FFF3DC" },
      title: "Your health deserves the best care!",
      items: [
        { message: "Book your next consultation today." },
      ],
    },
  ],
};
