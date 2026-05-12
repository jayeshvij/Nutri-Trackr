import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ALLERGENS = [
  "Gluten",
  "Dairy",
  "Nuts",
  "Peanuts",
  "Soy",
  "Eggs",
  "Fish",
  "Shellfish",
  "Sesame",
  "Sulfites",
];

const DIET_TYPES = [
  { value: "none", label: "No Restriction" },
  { value: "vegan", label: "Vegan" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "keto", label: "Keto" },
  { value: "paleo", label: "Paleo" },
  { value: "gluten-free", label: "Gluten-Free" },
  { value: "halal", label: "Halal" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { preferences, updatePreferences, scanHistory } = useApp();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const toggleAllergen = (allergen: string) => {
    const current = preferences.allergens;
    const updated = current.includes(allergen)
      ? current.filter((a) => a !== allergen)
      : [...current, allergen];
    updatePreferences({ allergens: updated });
  };

  const selectDiet = (value: string) => {
    updatePreferences({ dietType: value });
  };

  const avgScore =
    scanHistory.length > 0
      ? (
          scanHistory.reduce((sum, s) => sum + s.healthScore, 0) /
          scanHistory.length
        ).toFixed(1)
      : "—";

  const healthyCount = scanHistory.filter((s) => s.healthScore >= 7).length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        Platform.OS === "web" && { paddingBottom: 34 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingTop: topPadding + 12 }}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Profile
        </Text>

        <View
          style={[
            styles.statsCard,
            { backgroundColor: colors.primary },
          ]}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{scanHistory.length}</Text>
              <Text style={styles.statLabel}>Total Scans</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{avgScore}</Text>
              <Text style={styles.statLabel}>Avg Score</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{healthyCount}</Text>
              <Text style={styles.statLabel}>Healthy</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="alert-triangle" size={16} color={colors.harmful} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Allergens
            </Text>
          </View>
          <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>
            Select allergens to flag in scanned products
          </Text>
          <View style={styles.chipGrid}>
            {ALLERGENS.map((allergen) => {
              const selected = preferences.allergens.includes(allergen);
              return (
                <Pressable
                  key={allergen}
                  style={({ pressed }) => [
                    styles.allergenChip,
                    {
                      backgroundColor: selected ? colors.harmfulBg : colors.muted,
                      borderColor: selected ? colors.harmful : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={() => toggleAllergen(allergen)}
                >
                  {selected && (
                    <Feather name="check" size={12} color={colors.harmful} />
                  )}
                  <Text
                    style={[
                      styles.allergenText,
                      {
                        color: selected
                          ? colors.harmful
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    {allergen}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="heart" size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Diet Preference
            </Text>
          </View>
          <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>
            Personalize recommendations to your diet
          </Text>
          <View style={styles.dietGrid}>
            {DIET_TYPES.map((diet) => {
              const selected = preferences.dietType === diet.value;
              return (
                <Pressable
                  key={diet.value}
                  style={({ pressed }) => [
                    styles.dietChip,
                    {
                      backgroundColor: selected
                        ? colors.beneficialBg
                        : colors.muted,
                      borderColor: selected ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={() => selectDiet(diet.value)}
                >
                  {selected && (
                    <Feather name="check" size={12} color={colors.primary} />
                  )}
                  <Text
                    style={[
                      styles.dietText,
                      {
                        color: selected
                          ? colors.primary
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    {diet.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 20,
  },
  statsCard: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 28,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    color: "#fff",
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.75)",
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  sectionDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 14,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  allergenChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 4,
  },
  allergenText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  dietGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  dietChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 4,
  },
  dietText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
