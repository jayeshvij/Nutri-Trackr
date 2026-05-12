import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HealthGauge } from "@/components/HealthGauge";
import { IngredientChip } from "@/components/IngredientChip";
import { ScanRecord, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export default function ResultScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ data: string; saved?: string }>();
  const { addScan } = useApp();
  const [saved, setSaved] = useState(params.saved === "true");
  const savedRef = useRef(params.saved === "true");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  let result: ScanRecord | null = null;
  try {
    const parsed = JSON.parse(params.data ?? "{}");
    result = {
      id: parsed.id ?? generateId(),
      timestamp: parsed.timestamp ?? new Date().toISOString(),
      productName: parsed.productName ?? "Unknown Product",
      healthScore: parsed.healthScore ?? 5,
      ingredients: parsed.ingredients ?? [],
      comment: parsed.comment ?? "",
      allergenWarning: parsed.allergenWarning ?? false,
      matchedAllergens: parsed.matchedAllergens ?? [],
      alternatives: parsed.alternatives ?? [],
    };
  } catch {
    result = null;
  }

  useEffect(() => {
    if (result && !savedRef.current) {
      addScan(result);
      savedRef.current = true;
      setSaved(true);
    }
  }, []);

  if (!result) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        <Feather name="alert-circle" size={48} color={colors.mutedForeground} />
        <Text style={[styles.errorText, { color: colors.foreground }]}>
          Could not load results
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium" }}>
            Go back
          </Text>
        </Pressable>
      </View>
    );
  }

  const scoreColor =
    result.healthScore >= 7
      ? colors.beneficial
      : result.healthScore >= 4
        ? colors.neutral
        : colors.harmful;

  const beneficial = result.ingredients.filter(
    (i) => i.impact === "Beneficial"
  );
  const harmful = result.ingredients.filter((i) => i.impact === "Harmful");
  const neutral = result.ingredients.filter((i) => i.impact === "Neutral");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPadding + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text
          style={[styles.headerTitle, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {result.productName}
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPadding + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.scoreCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <HealthGauge score={result.healthScore} size={190} />
          <Text style={[styles.productName, { color: colors.foreground }]}>
            {result.productName}
          </Text>
        </View>

        {result.allergenWarning && (
          <View
            style={[
              styles.allergenBanner,
              {
                backgroundColor: colors.harmfulBg,
                borderColor: colors.harmful,
              },
            ]}
          >
            <Feather name="alert-triangle" size={18} color={colors.harmful} />
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.allergenTitle, { color: colors.harmful }]}
              >
                Allergen Alert
              </Text>
              <Text style={[styles.allergenDesc, { color: colors.harmful }]}>
                Contains: {result.matchedAllergens.join(", ")}
              </Text>
            </View>
          </View>
        )}

        <View
          style={[
            styles.commentCard,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          <Feather name="message-circle" size={16} color={colors.primary} />
          <Text style={[styles.commentText, { color: colors.foreground }]}>
            {result.comment}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View
            style={[
              styles.summaryBadge,
              { backgroundColor: colors.beneficialBg },
            ]}
          >
            <Text
              style={[styles.summaryNum, { color: colors.beneficial }]}
            >
              {beneficial.length}
            </Text>
            <Text
              style={[
                styles.summaryLabel,
                { color: colors.mutedForeground },
              ]}
            >
              Beneficial
            </Text>
          </View>
          <View
            style={[
              styles.summaryBadge,
              { backgroundColor: colors.neutralBg },
            ]}
          >
            <Text
              style={[styles.summaryNum, { color: colors.neutral }]}
            >
              {neutral.length}
            </Text>
            <Text
              style={[
                styles.summaryLabel,
                { color: colors.mutedForeground },
              ]}
            >
              Neutral
            </Text>
          </View>
          <View
            style={[
              styles.summaryBadge,
              { backgroundColor: colors.harmfulBg },
            ]}
          >
            <Text style={[styles.summaryNum, { color: colors.harmful }]}>
              {harmful.length}
            </Text>
            <Text
              style={[
                styles.summaryLabel,
                { color: colors.mutedForeground },
              ]}
            >
              Harmful
            </Text>
          </View>
        </View>

        {harmful.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.harmful }]}>
              Harmful Ingredients
            </Text>
            {harmful.map((ing, i) => (
              <IngredientChip
                key={i}
                name={ing.name}
                impact={ing.impact}
                reason={ing.reason}
              />
            ))}
          </View>
        )}

        {beneficial.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.beneficial }]}>
              Beneficial Ingredients
            </Text>
            {beneficial.map((ing, i) => (
              <IngredientChip
                key={i}
                name={ing.name}
                impact={ing.impact}
                reason={ing.reason}
              />
            ))}
          </View>
        )}

        {neutral.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[styles.sectionTitle, { color: colors.mutedForeground }]}
            >
              Neutral Ingredients
            </Text>
            {neutral.map((ing, i) => (
              <IngredientChip
                key={i}
                name={ing.name}
                impact={ing.impact}
                reason={ing.reason}
              />
            ))}
          </View>
        )}

        {result.alternatives.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Healthier Alternatives
            </Text>
            {result.alternatives.map((alt, i) => (
              <View
                key={i}
                style={[
                  styles.alternativeRow,
                  {
                    backgroundColor: colors.beneficialBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Feather
                  name="arrow-right"
                  size={14}
                  color={colors.primary}
                />
                <Text
                  style={[styles.alternativeText, { color: colors.foreground }]}
                >
                  {alt}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.savedRow}>
          <Feather
            name={saved ? "check-circle" : "clock"}
            size={14}
            color={saved ? colors.primary : colors.mutedForeground}
          />
          <Text
            style={[
              styles.savedText,
              { color: saved ? colors.primary : colors.mutedForeground },
            ]}
          >
            {saved ? "Saved to history" : "Saving..."}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.newScanBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/scan");
          }}
        >
          <Feather name="camera" size={16} color="#fff" />
          <Text style={styles.newScanText}>Scan Another Product</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 8,
  },
  content: {
    padding: 20,
  },
  scoreCard: {
    alignItems: "center",
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  productName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  allergenBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  allergenTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  allergenDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  commentCard: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
    alignItems: "flex-start",
  },
  commentText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    flex: 1,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  summaryBadge: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
  },
  summaryNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  alternativeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 6,
  },
  alternativeText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
    marginBottom: 16,
  },
  savedText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  newScanBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  newScanText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  errorText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginTop: 12,
  },
});
