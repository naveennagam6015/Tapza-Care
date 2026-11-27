import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { Booking, Doctor, Slot, ThemeColors } from "../types";
import { createBooking, getSlots } from "../services/mockApi";

type Props = {
  doctors: Doctor[];
  initialDoctor?: Doctor;
  colors: ThemeColors;
  onBack: () => void;
};

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

export default function BookingScreen({
  doctors,
  initialDoctor,
  colors,
  onBack,
}: Props) {
  const [doctor, setDoctor] = useState<Doctor | undefined>(initialDoctor);
  const [selectedDate, setSelectedDate] = useState(getDateKey(new Date()));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null,
  );
  const [retryCount, setRetryCount] = useState(0);
  const translateY = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const dates = useMemo(
    () =>
      Array.from({ length: 5 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() + index);
        return date;
      }),
    [],
  );

  const closeSheet = () => {
    Animated.timing(translateY, {
      toValue: 500,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setSheetVisible(false);
      translateY.setValue(0);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 5,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy > 0) translateY.setValue(gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > 100) {
          closeSheet();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  const openSheet = () => {
    setSheetVisible(true);
    translateY.setValue(0);
  };

  useEffect(() => {
    if (!doctor) {
      setSlots([]);
      setLoading(false);
      setError("");
      setSelectedSlot(null);
      return;
    }

    let active = true;

    const loadSlots = async () => {
      setLoading(true);
      setError("");
      setSelectedSlot(null);

      try {
        const result = await getSlots(doctor.id, selectedDate);
        if (active) setSlots(result);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load slots.",
          );
          setSlots([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSlots();

    return () => {
      active = false;
    };
  }, [doctor, selectedDate, retryCount]);

  useEffect(() => {
    if (confirmedBooking) {
      Animated.spring(successScale, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }).start();
    }
  }, [confirmedBooking, successScale]);

  const handleConfirm = async () => {
    if (!doctor || !selectedSlot) return;

    const slotToBook = selectedSlot;

    // Optimistic update: immediately show this slot as unavailable.
    setSlots((previous) =>
      previous.map((slot) =>
        slot.id === slotToBook.id ? { ...slot, available: false } : slot,
      ),
    );
    setBookingLoading(true);

    try {
      const result = await createBooking(doctor.id, slotToBook.id);
      setConfirmedBooking(result);
      setSheetVisible(false);
    } catch (err) {
      // Reconcile with the mock API if the booking fails.
      try {
        const latestSlots = await getSlots(doctor.id, selectedDate);
        setSlots(latestSlots);
      } catch {
        // Keep the current screen usable even if reconciliation fails.
      }

      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number(err.status)
          : undefined;

      if (status === 409) {
        Alert.alert(
          "Slot no longer available",
          "Sorry, another user has booked this time slot. Please select another slot.",
        );
      } else {
        Alert.alert(
          "Booking unsuccessful",
          err instanceof Error
            ? err.message
            : "Please choose another time and try again.",
        );
      }
    } finally {
      setBookingLoading(false);
    }
  };

  if (confirmedBooking) {
    return (
      <View
        style={[
          styles.successContainer,
          { backgroundColor: colors.background },
        ]}
      >
       <Animated.View
  style={[
    styles.successIcon,
    {
      backgroundColor: colors.secondary,
      transform: [{ scale: successScale }],
    },
  ]}
>
          <Ionicons name="checkmark-circle" size={76} color={colors.primary} />
        </Animated.View>

        <Text style={[styles.successTitle, { color: colors.textPrimary }]}>
          Appointment confirmed!
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Your appointment with {doctor?.name} has been booked successfully.
        </Text>

        <View style={[styles.bookingCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
            BOOKING ID
          </Text>
          <Text style={[styles.bookingId, { color: colors.primary }]}>
            {confirmedBooking.id}
          </Text>
          <Text style={[styles.detailText, { color: colors.textPrimary }]}>
            {doctor?.specialty}
          </Text>
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            {selectedDate}
          </Text>
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            {selectedSlot ? formatTime(selectedSlot.startsAt) : ""}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={onBack}
        >
          <Text style={[styles.primaryButtonText, { color: colors.surface }]}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Book an appointment
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Choose your doctor
        </Text>

        {doctors.map((item) => {
          const active = doctor?.id === item.id;

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                setDoctor(item);
                setConfirmedBooking(null);
              }}
              style={[
                styles.doctorCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                  borderWidth: active ? 2 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.doctorAvatar,
                  { backgroundColor: colors.secondary },
                ]}
              >
                <Ionicons name="person" size={25} color={colors.primary} />
              </View>

              <View style={styles.doctorInfo}>
                <Text
                  style={[styles.doctorName, { color: colors.textPrimary }]}
                >
                  {item.name}
                </Text>
                <Text
                  style={[styles.detailText, { color: colors.textSecondary }]}
                >
                  {item.specialty}
                </Text>
                <Text style={[styles.detailText, { color: colors.primary }]}>
                  ₹{item.feeInr} consultation
                </Text>
              </View>

              <Ionicons
                name={active ? "radio-button-on" : "radio-button-off"}
                size={22}
                color={colors.primary}
              />
            </TouchableOpacity>
          );
        })}

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Select a date
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.dateRow}>
            {dates.map((date) => {
              const key = getDateKey(date);
              const active = selectedDate === key;

              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => setSelectedDate(key)}
                  style={[
                    styles.dateCard,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={{ color: active ? colors.surface : colors.textSecondary }}
                  >
                    {date.toLocaleDateString("en-IN", { weekday: "short" })}
                  </Text>
                  <Text
                    style={[
                      styles.dateNumber,
                      { color: active ? colors.surface : colors.textPrimary },
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                  <Text
                    style={{ color: active ? colors.surface : colors.textSecondary }}
                  >
                    {date.toLocaleDateString("en-IN", { month: "short" })}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Available time slots
        </Text>

        {loading ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              Checking available slots...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.stateContainer}>
            <Ionicons
              name="cloud-offline-outline"
              size={32}
              color={colors.textSecondary}
            />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              {error}
            </Text>
            <TouchableOpacity
              onPress={() => setRetryCount((previous) => previous + 1)}
            >
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                Retry loading slots
              </Text>
            </TouchableOpacity>
          </View>
        ) : slots.filter((slot) => slot.available).length === 0 ? (
          <View style={styles.stateContainer}>
            <Ionicons
              name="calendar-outline"
              size={32}
              color={colors.textSecondary}
            />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              No available slots for this date. Please select another date.
            </Text>
          </View>
        ) : (
          <View style={styles.slotPreview}>
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              {slots.filter((slot) => slot.available).length} time slots
              available
            </Text>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={openSheet}
            >
<Text style={[styles.primaryButtonText, { color: colors.surface }]}>
  Choose a time slot
</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={sheetVisible}
        transparent
        animationType="slide"
        onRequestClose={closeSheet}
      >
        <View style={styles.modalBackdrop}>
          <TouchableOpacity
            style={styles.backdropTouch}
            activeOpacity={1}
            onPress={closeSheet}
          />
          <Animated.View
            style={[
              styles.bottomSheet,
              {
                backgroundColor: colors.surface,
                transform: [{ translateY }],
              },
            ]}
          >
            <View {...panResponder.panHandlers} style={styles.sheetHandleArea}>
              <View style={styles.sheetHandle} />
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Select a time
              </Text>
              <Text
                style={[styles.detailText, { color: colors.textSecondary }]}
              >
                Swipe down to close
              </Text>
            </View>

            <View style={styles.slotGrid}>
              {slots.map((slot) => {
                const active = selectedSlot?.id === slot.id;

                return (
                  <TouchableOpacity
                    key={slot.id}
                    disabled={!slot.available || bookingLoading}
                    onPress={() => setSelectedSlot(slot)}
                    style={[
                      styles.slotButton,
                      {
                        backgroundColor: active
                          ? colors.primary
                          : colors.background,
                        borderColor: active ? colors.primary : colors.secondary,
                        opacity: slot.available ? 1 : 0.4,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? colors.surface : colors.textPrimary,
                        fontWeight: "700",
                      }}
                    >
                      {formatTime(slot.startsAt)}
                    </Text>
                    {!slot.available && (
                      <Text
                        style={{ color: colors.textSecondary, fontSize: 10 }}
                      >
                        Booked
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              disabled={!selectedSlot || bookingLoading}
              onPress={handleConfirm}
              style={[
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  opacity: selectedSlot && !bookingLoading ? 1 : 0.5,
                },
              ]}
            >
              {bookingLoading ? (
<ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.surface }]}>
                  Confirm appointment
                </Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 15,
    gap: 12,
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 19, fontWeight: "800" },
  content: { padding: 16, paddingBottom: 35 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 12,
  },
  doctorCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    borderRadius: 16,
    marginBottom: 10,
  },
  doctorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  doctorInfo: { flex: 1, marginLeft: 12, gap: 3 },
  doctorName: { fontSize: 14, fontWeight: "800" },
  detailText: { fontSize: 12, lineHeight: 18 },
  dateRow: { flexDirection: "row", gap: 9 },
  dateCard: {
    width: 67,
    height: 88,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  dateNumber: { fontSize: 21, fontWeight: "900" },
  slotPreview: { gap: 12, marginBottom: 20 },
  primaryButton: {
    minHeight: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    marginTop: 12,
  },
  primaryButtonText: {
  color: "#FFFFFF",
  fontWeight: "800",
  fontSize: 14,
},
  stateContainer: {
    minHeight: 125,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 18,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.38)",
  },
  backdropTouch: { flex: 1 },
  bottomSheet: {
    padding: 20,
    paddingBottom: 32,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  sheetHandleArea: { alignItems: "center", paddingBottom: 18 },
  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#AAB5B2",

// backgroundColor: colors.border,

    marginBottom: 17,
  },
  sheetTitle: { fontSize: 20, fontWeight: "900" },
  slotGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 },
  slotButton: {
    width: "30%",
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  successIcon: {
    width: 125,
    height: 125,
    borderRadius: 65,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  successTitle: { fontSize: 23, fontWeight: "900", textAlign: "center" },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
  },
  bookingCard: {
    width: "100%",
    borderRadius: 18,
    padding: 20,
    marginTop: 25,
    gap: 8,
  },
  cardLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  bookingId: { fontSize: 20, fontWeight: "900", marginBottom: 5 },
});
