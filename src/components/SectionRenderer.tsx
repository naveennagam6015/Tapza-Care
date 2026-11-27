
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import type {
  AppTab,
  Doctor,
  HomeSection,
  ThemeColors,
} from "../types";

type Props = {
  section: HomeSection;
  doctors: Doctor[];
  colors: ThemeColors;
  onBook: (doctor?: Doctor) => void;
  // onNavigate: (screen: AppTab["screen"]) => void;
  onNavigate: (screen: string) => void;
  isVisible: boolean;
};

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  Consult: "medkit-outline",
  "Lab Tests": "flask-outline",
  Pharmacy: "medkit-outline",
  Vaccines: "bandage-outline",
  "Book Doctor": "calendar-outline",
  Prescriptions: "document-text-outline",
  Reminders: "notifications-outline",
  "Family Care": "people-outline",
  "General Consultation": "medical-outline",
  "Blood Test": "water-outline",
  "Health Checkup": "heart-outline",
  Vaccination: "shield-checkmark-outline",
};

export default function SectionRenderer({
  section,
  doctors,
  colors,
  onBook,
  onNavigate,
  isVisible,
}: Props) {

    const fadeAnim = React.useRef(new Animated.Value(0)).current;
const slideAnim = React.useRef(new Animated.Value(25)).current;

React.useEffect(() => {
  if (isVisible) {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }
}, [isVisible, fadeAnim, slideAnim]);
  const cardBackground =
    section.background.kind === "color"
      ? section.background.value
      : colors.surface;

  const renderContent = () => {
    switch (section.type) {
      case "hero_banner": {
        const hero = section.items[0] ?? {};

        return (
          <LinearGradient
            colors={["#087F72", "#20A58F", "#68C8AE"]}
            style={styles.hero}
          >
            <Text style={styles.heroGreeting}>
              {String(hero.greeting ?? "Good morning!")}
            </Text>

            <Text style={styles.heroTitle}>
              {section.title}
            </Text>

            <Text style={styles.heroSubtitle}>
              {String(hero.subtitle ?? "Your health matters to us")}
            </Text>

            <View style={styles.heroFooter}>
              <Text style={styles.heroButton}>
                {String(hero.buttonText ?? "Book Appointment")}
              </Text>

              <Ionicons
                name="arrow-forward-circle"
                size={28}
                color="#FFFFFF"
              />
            </View>
          </LinearGradient>
        );
      }

      case "category_chips":
        return (
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {section.title}
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {section.items.map((item, index) => {
                const name = String(item.name ?? "Service");

                return (
                  <View
                    key={String(item.id ?? index)}
                    style={styles.categoryItem}
                  >
                    <View
                      style={[
                        styles.categoryIcon,
                        { backgroundColor: colors.secondary },
                      ]}
                    >
                      <Ionicons
                        name={iconMap[name] ?? "medical-outline"}
                        size={23}
                        color={colors.primary}
                      />
                    </View>

                    <Text style={[styles.categoryText, { color: colors.textPrimary }]}>
                      {name}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        );

      
case "quick_actions":
  return (
    <View style={styles.sectionContainer}>
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        {section.title}
      </Text>

      <View style={styles.quickGrid}>
        {section.items.map((item, index) => {
          const name = String(item.name ?? "Action");

          return (
            <TouchableOpacity
              key={String(item.id ?? index)}
              style={styles.quickItem}
              activeOpacity={0.7}
              onPress={() => {
  const action = name.toLowerCase();

  if (action === "prescriptions") {
    onNavigate("prescriptions");
  } else if (action === "reminders") {
    onNavigate("reminders");
  } else if (action === "family care") {
    onNavigate("family");
  } else if (action === "book doctor" || action === "book") {
    onBook();
  }
}}
            >
              <View
                style={[
                  styles.quickIcon,
                  { backgroundColor: colors.secondary },
                ]}
              >
                <Ionicons
                  name={iconMap[name] ?? "apps-outline"}
                  size={25}
                  color={colors.primary}
                />
              </View>

              <Text style={[styles.quickText, { color: colors.textPrimary }]}>
                {name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );


      case "service_grid":
        return (
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {section.title}
            </Text>

            <View style={styles.serviceGrid}>
              {section.items.map((item, index) => {
                const name = String(item.name ?? "Healthcare Service");
                const price = Number(item.price ?? 0);

                return (
                  <View
                    key={String(item.id ?? index)}
                    style={[
                      styles.serviceCard,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <Ionicons
                      name={iconMap[name] ?? "medical-outline"}
                      size={28}
                      color={colors.primary}
                    />

                    <Text style={[styles.serviceName, { color: colors.textPrimary }]}>
                      {name}
                    </Text>

                    <Text style={[styles.servicePrice, { color: colors.primary }]}>
                      ₹{price}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        );

      case "doctor_carousel":
        return (
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {section.title}
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {doctors.map((doctor) => (
                <View
                  key={doctor.id}
                  style={[
                    styles.doctorCard,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Image
                    source={{ uri: doctor.photoUrl }}
                    style={styles.doctorImage}
                  />

                  <Text style={[styles.doctorName, { color: colors.textPrimary }]}>
                    {doctor.name}
                  </Text>

                  <Text style={[styles.doctorSpecialty, { color: colors.textSecondary }]}>
                    {doctor.specialty}
                  </Text>

                  <Text style={[styles.doctorFee, { color: colors.primary }]}>
                    ₹{doctor.feeInr} / consultation
                  </Text>

                  <Text
                    onPress={() => onBook(doctor)}
                    style={[styles.bookButton, { backgroundColor: colors.primary }]}
                  >
                    Book Now
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        );

      case "offer_strip":
        return (
          <View
            style={[
              styles.offer,
              { backgroundColor: cardBackground },
            ]}
          >
            <Ionicons
              name="heart-circle-outline"
              size={30}
              color={colors.primary}
            />

            <View style={styles.offerContent}>
              <Text style={[styles.offerTitle, { color: colors.textPrimary }]}>
                {section.title}
              </Text>

              <Text style={[styles.offerMessage, { color: colors.textSecondary }]}>
                {String(section.items[0]?.message ?? "")}
              </Text>
            </View>
          </View>
        );

      default:
        // Unknown section types must never crash the app.
        return null;
    }
  };

return (
  <Animated.View
    style={{
      opacity: fadeAnim,
      transform: [{ translateY: slideAnim }],
    }}
  >
    {renderContent()}
  </Animated.View>
);}

const styles = StyleSheet.create({
  hero: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 23,
    borderRadius: 22,
    minHeight: 185,
    justifyContent: "center",
  },
  heroGreeting: {
    color: "#E0F5EF",
    fontSize: 14,
    marginBottom: 9,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
  },
  heroSubtitle: {
    color: "#FFFFFF",
    fontSize: 14,
    marginTop: 8,
  },
  heroFooter: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroButton: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  sectionContainer: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 16,
  },
  categoryItem: {
    alignItems: "center",
    width: 84,
    marginRight: 10,
  },
  categoryIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 9,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickItem: {
    width: "23%",
    alignItems: "center",
  },
  quickIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  quickText: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  serviceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  serviceCard: {
    width: "48%",
    minHeight: 135,
    padding: 15,
    borderRadius: 17,
    marginBottom: 12,
    justifyContent: "space-between",
    elevation: 1,
  },
  serviceName: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 12,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: "800",
    marginTop: 8,
  },
  doctorCard: {
    width: 205,
    padding: 15,
    borderRadius: 18,
    marginRight: 13,
  },
  doctorImage: {
    width: 68,
    height: 68,
    borderRadius: 34,
    marginBottom: 12,
  },
  doctorName: {
    fontSize: 15,
    fontWeight: "800",
  },
  doctorSpecialty: {
    fontSize: 12,
    marginTop: 5,
  },
  doctorFee: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 10,
  },
  bookButton: {
    color: "#FFFFFF",
    fontWeight: "700",
    textAlign: "center",
    overflow: "hidden",
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 13,
  },
  offer: {
    marginHorizontal: 16,
    marginTop: 23,
    marginBottom: 25,
    padding: 17,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  offerContent: {
    flex: 1,
  },
  offerTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  offerMessage: {
    fontSize: 12,
    marginTop: 5,
  },
});
