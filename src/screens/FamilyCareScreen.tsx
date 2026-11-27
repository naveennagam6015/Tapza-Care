
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import type { ThemeColors } from "../types";

type FamilyMember = {
  id: string;
  name: string;
  age: string;
  relationship: string;
};

type Props = {
  colors: ThemeColors;
  onBack: () => void;
};

const STORAGE_KEY = "tapza_family_members";

export default function FamilyCareScreen({ colors, onBack }: Props) {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [relationship, setRelationship] = useState("");

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);

      if (saved) {
        setMembers(JSON.parse(saved) as FamilyMember[]);
      }
    } catch {
      Alert.alert("Error", "Unable to load family members.");
    } finally {
      setLoading(false);
    }
  };

  const saveMembers = async (updated: FamilyMember[]) => {
    setMembers(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleAddMember = async () => {
    if (!name.trim() || !age.trim() || !relationship.trim()) {
      Alert.alert("Missing details", "Please fill in all fields.");
      return;
    }

    if (!/^\d+$/.test(age.trim()) || Number(age) < 1 || Number(age) > 120) {
      Alert.alert("Invalid age", "Please enter a valid age.");
      return;
    }

    const newMember: FamilyMember = {
      id: Date.now().toString(),
      name: name.trim(),
      age: age.trim(),
      relationship: relationship.trim(),
    };

    try {
      await saveMembers([...members, newMember]);
      setName("");
      setAge("");
      setRelationship("");
      setShowForm(false);
    } catch {
      Alert.alert("Error", "Unable to save this family member.");
    }
  };

  const handleRemoveMember = (id: string) => {
    Alert.alert("Remove member", "Are you sure you want to remove this member?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await saveMembers(members.filter((member) => member.id !== id));
          } catch {
            Alert.alert("Error", "Unable to remove this member.");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={23} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Family Care
        </Text>

        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.banner, { backgroundColor: colors.secondary }]}>
          <Ionicons name="people-outline" size={35} color={colors.primary} />
          <Text style={[styles.bannerTitle, { color: colors.textPrimary }]}>
            Your Family, One Place
          </Text>
          <Text style={[styles.bannerText, { color: colors.textSecondary }]}>
            Manage your family members' basic profiles.
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Family Members ({members.length})
          </Text>

          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowForm(!showForm)}
          >
            <Ionicons name={showForm ? "close" : "add"} size={19} color="#FFFFFF" />
            <Text style={styles.addButtonText}>
              {showForm ? "Cancel" : "Add Member"}
            </Text>
          </TouchableOpacity>
        </View>

        {showForm && (
          <View style={[styles.form, { backgroundColor: colors.surface }]}>
            <Text style={[styles.formTitle, { color: colors.textPrimary }]}>
              Add Family Member
            </Text>

            <TextInput
              placeholder="Full name"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
            />

            <TextInput
              placeholder="Age"
              placeholderTextColor={colors.textSecondary}
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
            />

            <TextInput
              placeholder="Relationship (e.g. Father, Mother)"
              placeholderTextColor={colors.textSecondary}
              value={relationship}
              onChangeText={setRelationship}
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
            />

            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }]}
              onPress={handleAddMember}
            >
              <Text style={styles.saveButtonText}>Save Member</Text>
            </TouchableOpacity>
          </View>
        )}

        {members.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              No family members yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Tap Add Member to create your first family profile.
            </Text>
          </View>
        ) : (
          members.map((member) => (
            <View
              key={member.id}
              style={[styles.memberCard, { backgroundColor: colors.surface }]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
                <Ionicons name="person-outline" size={25} color={colors.primary} />
              </View>

              <View style={styles.memberInfo}>
                <Text style={[styles.memberName, { color: colors.textPrimary }]}>
                  {member.name}
                </Text>
                <Text style={[styles.memberDetails, { color: colors.textSecondary }]}>
                  {member.relationship} • {member.age} years
                </Text>
              </View>

              <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                <Ionicons name="trash-outline" size={21} color="#D9534F" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 8 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  backButton: { width: 40 },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  content: { padding: 16, paddingBottom: 35 },
  banner: {
    padding: 22,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 25,
  },
  bannerTitle: { fontSize: 19, fontWeight: "800", marginTop: 10 },
  bannerText: { fontSize: 12, marginTop: 6, textAlign: "center" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 17, fontWeight: "800" },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 4,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  form: { padding: 16, borderRadius: 15, marginBottom: 18 },
  formTitle: { fontSize: 16, fontWeight: "800", marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 11,
    fontSize: 14,
  },
  saveButton: { padding: 13, borderRadius: 10, alignItems: "center" },
  saveButtonText: { color: "#FFFFFF", fontWeight: "700" },
  emptyState: { alignItems: "center", paddingVertical: 45 },
  emptyTitle: { fontSize: 16, fontWeight: "700", marginTop: 12 },
  emptyText: { fontSize: 12, marginTop: 6, textAlign: "center" },
  memberCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 14,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  memberInfo: { flex: 1, marginLeft: 12 },
  memberName: { fontSize: 15, fontWeight: "800" },
  memberDetails: { fontSize: 12, marginTop: 5 },
});
