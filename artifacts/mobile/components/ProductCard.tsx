import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ScanRecord } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface ProductCardProps {
  scan: ScanRecord;
  onDelete?: (id: string) => void;
}

function getScoreColor(score: number, colors: ReturnType<typeof useColors>) {
  if (score >= 7) return colors.beneficial;
  if (score >= 4) return colors.neutral;
  return colors.harmful;
}

function getScoreBg(score: number, colors: ReturnType<typeof useColors>) {
  if (score >= 7) return colors.beneficialBg;
  if (score >= 4) return colors.neutralBg;
  return colors.harmfulBg;
}

function formatDate(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ProductCard({ scan, onDelete }: ProductCardProps) {
  const colors = useColors();
  const scoreColor = getScoreColor(scan.healthScore, colors);
  const scoreBg = getScoreBg(scan.healthScore, colors);

  const handlePress = () => {
    router.push({
      pathname: "/result",
      params: { data: JSON.stringify(scan), saved: "true" },
    });
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      onPress={handlePress}
    >
      <View style={styles.left}>
        <View
          style={[
            styles.scoreBadge,
            { backgroundColor: scoreBg, borderColor: scoreColor + "40" },
          ]}
        >
          <Text style={[styles.scoreText, { color: scoreColor }]}>
            {scan.healthScore.toFixed(1)}
          </Text>
        </View>
      </View>
      <View style={styles.middle}>
        <Text
          style={[styles.productName, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {scan.productName}
        </Text>
        <Text style={[styles.date, { color: colors.mutedForeground }]}>
          {formatDate(scan.timestamp)}
        </Text>
        <View style={styles.tags}>
          <Text style={[styles.ingredientCount, { color: colors.mutedForeground }]}>
            {scan.ingredients.length} ingredients
          </Text>
          {scan.allergenWarning && (
            <View style={[styles.allergenBadge, { backgroundColor: colors.harmfulBg }]}>
              <Feather name="alert-circle" size={10} color={colors.harmful} />
              <Text style={[styles.allergenText, { color: colors.harmful }]}>
                Allergen
              </Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.right}>
        {onDelete && (
          <Pressable
            onPress={() => onDelete(scan.id)}
            hitSlop={12}
            style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
          >
            <Feather name="trash-2" size={16} color={colors.mutedForeground} />
          </Pressable>
        )}
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  left: {
    alignItems: "center",
  },
  scoreBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  middle: {
    flex: 1,
    gap: 2,
  },
  productName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  date: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  tags: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  ingredientCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  allergenBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  allergenText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
