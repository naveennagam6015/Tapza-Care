import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { Prescription, ThemeColors } from "../types";
import { getPrescriptions } from "../services/mockApi";

type Props = {
  colors: ThemeColors;
  onBack: () => void;
};

type Timing = "morning" | "afternoon" | "night";

const timingInfo: {
  id: Timing;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: "morning", label: "Morning", icon: "sunny-outline" },
  { id: "afternoon", label: "Afternoon", icon: "partly-sunny-outline" },
  { id: "night", label: "Night", icon: "moon-outline" },
];

export default function PrescriptionsScreen({ colors, onBack }: Props) {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [selected, setSelected] = useState<Prescription | null>(null);
  const [takenDoses, setTakenDoses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getPrescriptions();

const savedDoses = await AsyncStorage.getItem(
  "tapza_taken_doses"
);

if (active) {
  setPrescriptions(result);

 if (savedDoses) {
  try {
    const parsedDoses: unknown = JSON.parse(savedDoses);

    if (
      Array.isArray(parsedDoses) &&
      parsedDoses.every((dose) => typeof dose === "string")
    ) {
      setTakenDoses(parsedDoses);
    }
  } catch {
    console.warn("Unable to restore saved dose tracking data.");
  }
}
}
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load prescriptions."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

const toggleDose = async (doseId: string) => {
  let updatedDoses: string[] = [];

  setTakenDoses((previous) => {
    updatedDoses = previous.includes(doseId)
      ? previous.filter((id) => id !== doseId)
      : [...previous, doseId];

    return updatedDoses;
  });

  await AsyncStorage.setItem(
    "tapza_taken_doses",
    JSON.stringify(updatedDoses)
  );
};

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textSecondary, marginTop: 12 }}>
          Loading your prescriptions...
        </Text>
      </View>
    );
  }

  if (selected) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSelected(null)}>
            <Ionicons name="arrow-back" size={25} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Prescription details
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <Ionicons name="document-text-outline" size={34} color={colors.primary} />
            <Text style={[styles.doctorName, { color: colors.textPrimary }]}>
              {selected.doctorName}
            </Text>
            <Text style={{ color: colors.textSecondary }}>
              {selected.clinicName}
            </Text>
            <Text style={{ color: colors.textSecondary, marginTop: 6 }}>
              Prescription date: {selected.issuedAt}
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Medicines and schedule
          </Text>

          {selected.medicines.map((medicine) => (
            <View
              key={medicine.id}
              style={[styles.medicineCard, { backgroundColor: colors.surface }]}
            >
              <View style={styles.medicineHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.medicineName, { color: colors.textPrimary }]}>
                    {medicine.name}
                  </Text>
                  <Text style={{ color: colors.textSecondary, marginTop: 4 }}>
                    {medicine.dose} · {medicine.days} days
                  </Text>
                </View>
                <Ionicons name="medical-outline" size={23} color={colors.primary} />
              </View>

              {timingInfo
                .filter((timing) => medicine.timing.includes(timing.id))
                .map((timing) => {
                //   const doseId = `${medicine.id}-${timing.id}`;
                  const doseId = `${selected.id}-${medicine.id}-${timing.id}`;
                  const taken = takenDoses.includes(doseId);

                  return (
                    <TouchableOpacity
                      key={doseId}
                      onPress={() => toggleDose(doseId)}
                      style={[
                        styles.doseRow,
                        { borderTopColor: colors.background },
                      ]}
                    >
                      <View style={styles.doseInfo}>
                        <Ionicons
                          name={timing.icon}
                          size={20}
                          color={colors.primary}
                        />
                        <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                          {timing.label}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.takenButton,
                          {
                            backgroundColor: taken
                              ? colors.primary
                              : colors.secondary,
                          },
                        ]}
                      >
                        <Ionicons
                          name={taken ? "checkmark" : "ellipse-outline"}
                          size={16}
                          color={taken ? "#FFFFFF" : colors.primary}
                        />
                        <Text
                          style={{
                            color: taken ? "#FFFFFF" : colors.primary,
                            fontSize: 11,
                            fontWeight: "700",
                          }}
                        >
                          {taken ? "Taken" : "Mark taken"}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
            </View>
          ))}

          <Text style={[styles.note, { color: colors.textSecondary }]}>
            Follow your doctor's instructions. Marking a dose here is a tracking
            feature and does not change your prescription.
          </Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={25} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          My prescriptions
        </Text>
      </View>

      {error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={40} color={colors.textSecondary} />
          <Text style={{ color: colors.textSecondary, marginTop: 12 }}>
            {error}
          </Text>
        </View>
      ) : prescriptions.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="document-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            No prescriptions yet
          </Text>
          <Text style={{ color: colors.textSecondary, textAlign: "center" }}>
            Your prescriptions will appear here after your clinic visit.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={{ color: colors.textSecondary, marginBottom: 14 }}>
            {prescriptions.length} prescription(s) available
          </Text>

          {prescriptions.map((prescription) => (
            <TouchableOpacity
              key={prescription.id}
              onPress={() => setSelected(prescription)}
              style={[styles.prescriptionCard, { backgroundColor: colors.surface }]}
            >
              <View style={[styles.documentIcon, { backgroundColor: colors.secondary }]}>
                <Ionicons name="document-text-outline" size={27} color={colors.primary} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.doctorName, { color: colors.textPrimary }]}>
                  {prescription.doctorName}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                  {prescription.clinicName}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 5 }}>
                  {prescription.issuedAt} · {prescription.medicines.length} medicines
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={21} color={colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    padding: 18,
  },
  headerTitle: { fontSize: 19, fontWeight: "800" },
  content: { padding: 16, paddingBottom: 35 },
  prescriptionCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 17,
    padding: 15,
    marginBottom: 12,
    gap: 12,
  },
  documentIcon: {
    width: 51,
    height: 51,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  doctorName: { fontSize: 15, fontWeight: "800" },
  summaryCard: {
    borderRadius: 18,
    alignItems: "center",
    padding: 22,
    gap: 7,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginTop: 23,
    marginBottom: 13,
  },
  medicineCard: {
    borderRadius: 17,
    padding: 15,
    marginBottom: 13,
  },
  medicineHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 13,
  },
  medicineName: { fontSize: 15, fontWeight: "800" },
  doseRow: {
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  doseInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  takenButton: {
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  note: { fontSize: 11, lineHeight: 17, marginTop: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "800", marginTop: 15, marginBottom: 7 },
});
