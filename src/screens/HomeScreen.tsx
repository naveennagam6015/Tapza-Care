import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  RefreshControl,
  Alert,
    BackHandler,

} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

import type { Doctor, LayoutConfig } from "../types";

import { getConfig, getDoctors } from "../services/mockApi";
import { getTheme } from "../theme/theme";
import SectionRenderer from "../components/SectionRenderer";
import BookingScreen from "./BookingScreen";
import PrescriptionsScreen from "./PrescriptionsScreen";
import BottomNavigation from "../components/BottomNavigation";
import type { AppTab } from "../types";
import RemindersScreen from "./RemindersScreen";
import FamilyCareScreen from "./FamilyCareScreen";
const CONFIG_KEY = "tapza_last_good_config";

export default function HomeScreen() {
  const [familyVisible, setFamilyVisible] = useState(false);
  const [bookingVisible, setBookingVisible] = useState(false);
const [remindersVisible, setRemindersVisible] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | undefined>();

  const [prescriptionsVisible, setPrescriptionsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab["screen"]>("home");
  const [config, setConfig] = useState<LayoutConfig | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [festival, setFestival] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [visibleSectionIds, setVisibleSectionIds] = useState<string[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
  const sectionLayouts = useRef<Record<string, { y: number; height: number }>>(
    {},
  );

  const scrollOffset = useRef(0);
  const viewportHeight = useRef(0);


  useEffect(() => {
const handleHardwareBack = () => {
  if (bookingVisible) {
    setBookingVisible(false);
    setSelectedDoctor(undefined);
    setActiveTab("home");
    return true;
  }

  if (prescriptionsVisible) {
    setPrescriptionsVisible(false);
    setActiveTab("home");
    return true;
  }

  if (remindersVisible) {
    setRemindersVisible(false);
    setActiveTab("home");
    return true;
  }

  if (familyVisible) {
    setFamilyVisible(false);
    setActiveTab("home");
    return true;
  }

  if (activeTab !== "home") {
    setActiveTab("home");
    return true;
  }

  return false;
};

  const backHandler = BackHandler.addEventListener(
    "hardwareBackPress",
    handleHardwareBack
  );

  return () => backHandler.remove();
// }, [bookingVisible, prescriptionsVisible, activeTab]);
}, [
  bookingVisible,
  prescriptionsVisible,
  remindersVisible,
  familyVisible,
  activeTab,
]);

  const revealVisibleSections = () => {
    const top = scrollOffset.current;
    const bottom = top + viewportHeight.current;

    const visibleIds = Object.entries(sectionLayouts.current)
      .filter(([, layout]) => {
        return layout.y < bottom && layout.y + layout.height > top;
      })
      .map(([id]) => id);

    if (visibleIds.length === 0) return;

    setVisibleSectionIds((previous) => {
      const previousSet = new Set(previous);

      const newIds = visibleIds.filter((id) => !previousSet.has(id));

      return newIds.length > 0 ? [...previous, ...newIds] : previous;
    });
  };

  const handleTabPress = (screen: AppTab["screen"]) => {
    setActiveTab(screen);

    if (screen === "prescriptions") {
      setPrescriptionsVisible(true);
    } else if (screen === "bookings") {
      setBookingVisible(true);
    } else if (screen === "home") {
      setBookingVisible(false);
      setPrescriptionsVisible(false);
    } else {
      Alert.alert("Profile", "Profile screen coming soon.");
    }
  };

  const loadHome = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [newConfig, doctorData] = await Promise.all([
        getConfig(festival),
        getDoctors(),
      ]);

      setConfig(newConfig);
      setDoctors(doctorData);

      await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(newConfig));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";

      setError(message);

      // Use previously cached config if network request fails.
      const cached = await AsyncStorage.getItem(CONFIG_KEY);

      if (cached) {
        try {
          setConfig(JSON.parse(cached) as LayoutConfig);
        } catch {
          setError("Unable to load cached configuration.");
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, [festival]);

  useEffect(() => {
    setVisibleSectionIds([]);
    sectionLayouts.current = {};
    scrollOffset.current = 0;
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, [festival]);

  const handleThemeSwitch = () => {
    setFestival((previous) => !previous);
  };

  const handleBook = (doctor?: Doctor) => {
    setSelectedDoctor(doctor);
    setBookingVisible(true);
  };

 const handleNavigate = (destination?: string) => {
  if (destination === "prescriptions") {
    setPrescriptionsVisible(true);
    return;
  }

  if (destination === "reminders") {
    setRemindersVisible(true);
    return;
  }

  if (destination === "family") {
    setFamilyVisible(true);
    return;
  }

  Alert.alert("Coming soon", "This feature will be available soon.");
};

  if (loading && !config) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087F72" />
        <Text style={styles.loadingText}>Preparing your healthcare...</Text>
      </View>
    );
  }

  if (!config) {
    return (
      <View style={styles.center}>
        <Ionicons name="cloud-offline-outline" size={48} color="#087F72" />

        <Text style={styles.errorTitle}>Unable to load Home</Text>
        <Text style={styles.loadingText}>{error}</Text>

        <TouchableOpacity style={styles.retryButton} onPress={() => loadHome()}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (bookingVisible) {
    const bookingTheme = getTheme(config.theme);

    return (
      <BookingScreen
        doctors={doctors}
        initialDoctor={selectedDoctor}
        colors={bookingTheme.colors}
        onBack={() => {
          setBookingVisible(false);
          setSelectedDoctor(undefined);
          setActiveTab("home");
        }}
      />
    );
  }
  if (prescriptionsVisible) {
  return (
    <PrescriptionsScreen
      colors={getTheme(config.theme).colors}
      onBack={() => {
        setPrescriptionsVisible(false);
        setActiveTab("home");
      }}
    />
  );
  
}
if (remindersVisible) {
  return (
    <RemindersScreen
      colors={getTheme(config.theme).colors}
      onBack={() => {
        setRemindersVisible(false);
        setActiveTab("home");
      }}
    />
  );
}
if (familyVisible) {
  return (
    <FamilyCareScreen
      colors={getTheme(config.theme).colors}
      onBack={() => {
        setFamilyVisible(false);
        setActiveTab("home");
      }}
    />
  );
}
  const theme = getTheme(config.theme);
  const colors = theme.colors;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar backgroundColor={colors.background} barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={[styles.brand, { color: colors.primary }]}>
            Tapza Care
          </Text>
          <Text style={[styles.location, { color: colors.textSecondary }]}>
            <Ionicons name="location-outline" size={13} />
            Hyderabad, Telangana
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.profileButton, { backgroundColor: colors.secondary }]}
          onPress={() => handleNavigate()}
        >
          <Ionicons name="person-outline" size={23} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View
        style={[styles.searchContainer, { backgroundColor: colors.surface }]}
      >
        <Ionicons
          name="search-outline"
          size={21}
          color={colors.textSecondary}
        />

        <TextInput
          placeholder="Search doctors, services..."
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />

        <Ionicons name="options-outline" size={21} color={colors.primary} />
      </View>

      <View style={styles.themeRow}>
        <Text style={[styles.themeLabel, { color: colors.textSecondary }]}>
          Display theme
        </Text>

        <TouchableOpacity
          onPress={handleThemeSwitch}
          style={[styles.themeButton, { backgroundColor: colors.secondary }]}
        >
          <Ionicons
            name={festival ? "sparkles-outline" : "sunny-outline"}
            size={16}
            color={colors.primary}
          />

          <Text style={[styles.themeButtonText, { color: colors.primary }]}>
            {festival ? "Diwali Theme" : "Normal Theme"}
          </Text>

          <Ionicons name="swap-horizontal" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>
      {/* <TouchableOpacity
  onPress={() => handleNavigate("prescriptions")}
  style={{
    marginHorizontal: 16,
    marginTop: 15,
    padding: 15,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  }}
>
  <Ionicons
    name="document-text-outline"
    size={20}
    color={colors.primary}
  />
  <Text style={{ color: colors.primary, fontWeight: "700" }}>
    My Prescriptions
  </Text>
</TouchableOpacity> */}
      {error ? (
        <Text style={styles.cacheNotice}>
          Offline mode: Showing available saved data.
        </Text>
      ) : null}
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        onLayout={(event) => {
          viewportHeight.current = event.nativeEvent.layout.height;
          revealVisibleSections();
        }}
        onScroll={(event) => {
          scrollOffset.current = event.nativeEvent.contentOffset.y;
          revealVisibleSections();
        }}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadHome(true)}
            tintColor={colors.primary}
          />
        }
      >
        {config.sections.map((section) => (
          <View
            key={section.id}
            onLayout={(event) => {
              const { y, height } = event.nativeEvent.layout;

              sectionLayouts.current[section.id] = { y, height };
              revealVisibleSections();
            }}
          >
            <SectionRenderer
              section={section}
              doctors={doctors}
              colors={colors}
              onBook={handleBook}
              onNavigate={handleNavigate}
              isVisible={visibleSectionIds.includes(section.id)}
            />
          </View>
        ))}

        <View style={styles.bottomSpace} />
      </ScrollView>

      <BottomNavigation
        tabs={config.tabs}
        activeTab={activeTab}
        colors={colors}
        onTabPress={handleTabPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 7,
  },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 25,
    fontWeight: "900",
  },
  location: {
    fontSize: 12,
    marginTop: 5,
  },
  profileButton: {
    width: 45,
    height: 45,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    marginHorizontal: 16,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  themeRow: {
    marginHorizontal: 16,
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  themeLabel: {
    fontSize: 12,
  },
  themeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },
  themeButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
  cacheNotice: {
    color: "#A66A15",
    fontSize: 11,
    marginHorizontal: 17,
    marginTop: 8,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F6F9F8",
  },
  loadingText: {
    color: "#71817D",
    fontSize: 14,
    marginTop: 12,
    textAlign: "center",
  },
  errorTitle: {
    fontSize: 19,
    fontWeight: "800",
    marginTop: 15,
    color: "#18332F",
  },
  retryButton: {
    backgroundColor: "#087F72",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  bottomSpace: {
    height: 30,
  },
});
