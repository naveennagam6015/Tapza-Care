import type {
  Booking,
  Doctor,
  LayoutConfig,
  Prescription,
  Slot,
} from "../types";

import { normalConfig } from "../config/normalConfig";
import { festivalConfig } from "../config/festivalConfig";

// Change these settings to test network conditions.
export const mockSettings = {
  latency: 500,
  shouldFail: false,
  emptyPrescriptions: false,
};

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

async function simulateRequest<T>(data: T): Promise<T> {
  await wait(mockSettings.latency);

  if (mockSettings.shouldFail) {
    throw new Error("Network request failed. Please try again.");
  }

  return data;
}

// Mock doctors
const doctors: Doctor[] = [
  {
    id: "doc1",
    name: "Dr. Ananya Reddy",
    specialty: "General Physician",
    photoUrl: "https://i.pravatar.cc/300?img=47",
    feeInr: 499,
    languages: ["English", "Telugu", "Hindi"],
  },
  {
    id: "doc2",
    name: "Dr. Rahul Sharma",
    specialty: "Cardiologist",
    photoUrl: "https://i.pravatar.cc/300?img=12",
    feeInr: 799,
    languages: ["English", "Hindi"],
  },
  {
    id: "doc3",
    name: "Dr. Priya Kumar",
    specialty: "Dermatologist",
    photoUrl: "https://i.pravatar.cc/300?img=44",
    feeInr: 599,
    languages: ["English", "Telugu"],
  },
];

// Mock prescriptions
const prescriptions: Prescription[] = [
  {
    id: "RX001",
    issuedAt: "2026-11-25",
    doctorName: "Dr. Ananya Reddy",
    clinicName: "Tapza Care Clinic, Hyderabad",
    medicines: [
      {
        id: "med1",
        name: "Paracetamol",
        dose: "500 mg",
        days: 3,
        timing: ["morning", "night"],
      },
      {
        id: "med2",
        name: "Vitamin C",
        dose: "500 mg",
        days: 7,
        timing: ["morning"],
      },
      {
        id: "med3",
        name: "Cetirizine",
        dose: "10 mg",
        days: 5,
        timing: ["night"],
      },
    ],
  },
];

// GET /config
export async function getConfig(festival = false): Promise<LayoutConfig> {
  return simulateRequest(festival ? festivalConfig : normalConfig);
}

// GET /doctors
export async function getDoctors(): Promise<Doctor[]> {
  return simulateRequest(doctors);
}

// GET /slots?doctorId=&date=
export async function getSlots(
  doctorId: string,
  date: string,
): Promise<Slot[]> {
  const times = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00"];

  const slots: Slot[] = times.map((time, index) => {
    const start = new Date(`${date}T${time}:00`);
    const end = new Date(start.getTime() + 30 * 60 * 1000);

    return {
      id: `${doctorId}-${date}-${index}`,
      doctorId,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      available:
        index !== 2 && !bookedSlots.has(`${doctorId}-${date}-${index}`),
    };
  });

  return simulateRequest(slots);
}

// POST /bookings
const bookedSlots = new Set<string>();

export async function createBooking(
  doctorId: string,
  slotId: string,
): Promise<Booking> {
  await wait(mockSettings.latency);

  if (mockSettings.shouldFail) {
    throw new Error("Booking failed. Please try again.");
  }

 if (bookedSlots.has(slotId)) {
  const conflictError = new Error(
    "This slot is already booked. Choose another."
  ) as Error & { status: number };

  conflictError.status = 409;

  throw conflictError;
}

  bookedSlots.add(slotId);

  return {
    id: `BK${Date.now()}`,
    doctorId,
    slotId,
    status: "confirmed",
  };
}

// GET /prescriptions
export async function getPrescriptions(): Promise<Prescription[]> {
  const result = mockSettings.emptyPrescriptions ? [] : prescriptions;

  return simulateRequest(result);
}
