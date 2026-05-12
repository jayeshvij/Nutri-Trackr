import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

type Impact = "Beneficial" | "Harmful" | "Neutral";

interface IngredientChipProps {
  name: string;
  impact: Impact;
  reason?: string;
}

export function IngredientChip({ name, impact, reason }: IngredientChipProps) {
  const colors = useColors();

  const chipColor =
    impact === "Beneficial"
      ? colors.beneficial
      : impact === "Harmful"
        ? colors.harmful
        : colors.neutral;

  const chipBg =
    impact === "Beneficial"
      ? colors.beneficialBg
      : impact === "Harmful"
        ? colors.harmfulBg
        : colors.neutralBg;

  const dot =
    impact === "Beneficial" ? "●" : impact === "Harmful" ? "●" : "●";

  return (
    <View style={[styles.chip, { backgroundColor: chipBg, borderColor: chipColor + "40" }]}>
      <View style={[styles.dot, { backgroundColor: chipColor }]} />
      <View style={styles.textContainer}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {name}
        </Text>
        {reason ? (
          <Text style={[styles.reason, { color: colors.mutedForeground }]} numberOfLines={2}>
            {reason}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
    flexShrink: 0,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  reason: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    lineHeight: 16,
  },
});
