
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { AppTab, ThemeColors } from "../types";

type Props = {
  tabs: AppTab[];
  activeTab: string;
  colors: ThemeColors;
  onTabPress: (screen: AppTab["screen"]) => void;
};

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  home: "home-outline",
  calendar: "calendar-outline",
  "file-text": "document-text-outline",
  user: "person-outline",
};

export default function BottomNavigation({
  tabs,
  activeTab,
  colors,
  onTabPress,
}: Props) {
  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {tabs.map((tab) => {
        const active = activeTab === tab.screen;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            onPress={() => onTabPress(tab.screen)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={iconMap[tab.icon] ?? "apps-outline"}
              size={23}
              color={active ? colors.primary : colors.textSecondary}
            />

            <Text
              style={[
                styles.label,
                {
                  color: active ? colors.primary : colors.textSecondary,
                  fontWeight: active ? "800" : "500",
                },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 12,
    borderTopWidth: 0.5,
    borderTopColor: "#E5EAE8",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 44,
  },
  label: {
    fontSize: 11,
  },
});
