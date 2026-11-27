
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

import type { Prescription, ThemeColors } from "../types";
import { getPrescriptions } from "../services/mockApi";

type Props = {
  colors: ThemeColors;
  onBack: () => void;
};

type ReminderSettings = Record<string, boolean>;

const REMINDER_KEY = "tapza_medicine_reminders";

const timingInfo = {
  morning: { label: "Morning", time: "8:00 AM", icon: "sunny-outline" as const },
  afternoon: { label: "Afternoon", time: "1:00 PM", icon: "partly-sunny-outline" as const },
  night: { label: "Night", time: "8:00 PM", icon: "moon-outline" as const },
};

export default function RemindersScreen({ colors, onBack }: Props) {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [settings, setSettings] = useState<ReminderSettings>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    try {
      setLoading(true);
      setError("");

      const [data, savedSettings] = await Promise.all([
        getPrescriptions(),
        AsyncStorage.getItem(REMINDER_KEY),
      ]);

      setPrescriptions(data);

      if (savedSettings) {
        const parsed: unknown = JSON.parse(savedSettings);

        if (
          parsed !== null &&
          typeof parsed === "object" &&
          !Array.isArray(parsed)
        ) {
          setSettings(parsed as ReminderSettings);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load medicine reminders."
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleReminder = async (reminderId: string, enabled: boolean) => {
    const updatedSettings = {
      ...settings,
      [reminderId]: enabled,
    };

    setSettings(updatedSettings);

    try {
      await AsyncStorage.setItem(
        REMINDER_KEY,
        JSON.stringify(updatedSettings)
      );
    } catch {
      setSettings(settings);
      Alert.alert("Error", "Unable to save reminder preference.");
    }
  };

  const reminderCount = Object.values(settings).filter(Boolean).length;

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          Loading your reminders...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={[styles.backButton, { backgroundColor: colors.secondary }]}
        >
          <Ionicons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Medicine Reminders
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Manage your daily medicine reminders
          </Text>
        </View>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.summaryLabel}>Active reminders</Text>
          <Text style={styles.summaryCount}>{reminderCount}</Text>
          <Text style={styles.summaryDescription}>
            Medicine schedules enabled
          </Text>
        </View>

        <Ionicons name="notifications" size={42} color="#FFFFFF" />
      </View>

      {error ? (
        <View style={styles.center}>
          <Text style={{ color: colors.textPrimary }}>{error}</Text>
          <TouchableOpacity onPress={loadReminders}>
            <Text style={{ color: colors.primary, marginTop: 12 }}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      ) : prescriptions.length === 0 ? (
        <View style={styles.center}>
          <Ionicons
            name="notifications-off-outline"
            size={48}
            color={colors.textSecondary}
          />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            No medicines found
          </Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Your medicine reminders will appear here when you have prescriptions.
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {prescriptions.map((prescription) => (
            <View key={prescription.id}>
              <Text
                style={[styles.sectionTitle, { color: colors.textPrimary }]}
              >
                {prescription.doctorName}
              </Text>

              {prescription.medicines.map((medicine) => (
                <View
                  key={`${prescription.id}-${medicine.id}`}
                  style={[
                    styles.medicineCard,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <View style={styles.medicineHeader}>
                    <View style={styles.medicineIcon}>
                      <Ionicons
                        name="medkit-outline"
                        size={21}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.medicineInfo}>
                      <Text
                        style={[
                          styles.medicineName,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {medicine.name}
                      </Text>
                      <Text
                        style={[
                          styles.medicineDose,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {medicine.dose} · {medicine.days} days
                      </Text>
                    </View>
                  </View>

                  {medicine.timing.map((timing) => {
                    const reminderId = `${prescription.id}-${medicine.id}-${timing}`;
                    const enabled = settings[reminderId] ?? false;
                    const info = timingInfo[timing];

                    return (
                      <View
                        key={reminderId}
                        style={[
                          styles.reminderRow,
                          { borderTopColor: colors.background },
                        ]}
                      >
                        <View style={styles.timingIcon}>
                          <Ionicons
                            name={info.icon}
                            size={20}
                            color={colors.primary}
                          />
                        </View>

                        <View style={styles.timingInfo}>
                          <Text
                            style={[
                              styles.timingLabel,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {info.label}
                          </Text>
                          <Text
                            style={[
                              styles.timingTime,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {info.time}
                          </Text>
                        </View>

                        <Switch
                          value={enabled}
                          onValueChange={(value) =>
                            toggleReminder(reminderId, value)
                          }
                          trackColor={{
                            false: colors.secondary,
                            true: colors.primary,
                          }}
                          thumbColor="#FFFFFF"
                          accessibilityLabel={`${info.label} reminder for ${medicine.name}`}
                        />
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          ))}

          <View style={styles.footer}>
            <Ionicons
              name="information-circle-outline"
              size={17}
              color={colors.textSecondary}
            />
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              These settings are saved in this app. They do not send phone
              notifications yet.
            </Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  summaryCard: {
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryLabel: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  summaryCount: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    marginTop: 5,
  },
  summaryDescription: {
    color: "#FFFFFF",
    fontSize: 11,
    marginTop: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginHorizontal: 18,
    marginTop: 18,
    marginBottom: 9,
  },
  medicineCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 15,
    padding: 14,
    elevation: 1,
  },
  medicineHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 12,
  },
  medicineIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E0F2EF",
    alignItems: "center",
    justifyContent: "center",
  },
  medicineInfo: {
    marginLeft: 12,
    flex: 1,
  },
  medicineName: {
    fontSize: 14,
    fontWeight: "800",
  },
  medicineDose: {
    fontSize: 12,
    marginTop: 4,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    borderTopWidth: 1,
  },
  timingIcon: {
    width: 34,
    alignItems: "center",
  },
  timingInfo: {
    flex: 1,
    marginLeft: 8,
  },
  timingLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  timingTime: {
    fontSize: 11,
    marginTop: 3,
  },
  footer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    margin: 18,
  },
  footerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  infoText: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginTop: 14,
  },
});
