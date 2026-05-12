import { Feather } from "@expo/vector-icons";
import { useAnalyzeIngredients } from "@workspace/api-client-react";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type ScanMode = "barcode" | "manual";

export default function ScanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { preferences } = useApp();
  const [mode, setMode] = useState<ScanMode>("barcode");
  const [scanned, setScanned] = useState(false);
  const [ingredients, setIngredients] = useState("");
  const [productName, setProductName] = useState("");
  const [fetchingBarcode, setFetchingBarcode] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const mutation = useAnalyzeIngredients();
  const scannedRef = useRef(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const handleBarcodeScan = useCallback(
    async (result: { data: string }) => {
      if (scannedRef.current || fetchingBarcode) return;
      scannedRef.current = true;
      setScanned(true);
      setFetchingBarcode(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      try {
        const barcode = result.data;
        const res = await fetch(
          `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
        );
        const data = await res.json();
        if (data.status === 1 && data.product) {
          const p = data.product;
          setProductName(p.product_name || `Product ${barcode}`);
          setIngredients(p.ingredients_text || "");
          setMode("manual");
        } else {
          setProductName(`Product ${barcode}`);
          setIngredients("");
          setMode("manual");
        }
      } catch {
        setMode("manual");
      } finally {
        setFetchingBarcode(false);
      }
    },
    [fetchingBarcode]
  );

  const handleAnalyze = async () => {
    if (!ingredients.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    mutation.mutate(
      {
        data: {
          ingredients: ingredients.trim(),
          productName: productName.trim() || undefined,
          userAllergens: preferences.allergens,
          dietType: preferences.dietType !== "none" ? preferences.dietType : undefined,
        },
      },
      {
        onSuccess: (result) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.push({
            pathname: "/result",
            params: { data: JSON.stringify(result) },
          });
        },
        onError: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        },
      }
    );
  };

  const resetScan = () => {
    scannedRef.current = false;
    setScanned(false);
    setIngredients("");
    setProductName("");
    mutation.reset();
  };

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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Scan Product
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={[styles.tabs, { borderBottomColor: colors.border }]}>
        {(["barcode", "manual"] as ScanMode[]).map((m) => (
          <Pressable
            key={m}
            style={[
              styles.tab,
              mode === m && {
                borderBottomColor: colors.primary,
              },
            ]}
            onPress={() => {
              setMode(m);
              if (m === "barcode") resetScan();
            }}
          >
            <Feather
              name={m === "barcode" ? "camera" : "edit-3"}
              size={15}
              color={
                mode === m ? colors.primary : colors.mutedForeground
              }
            />
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    mode === m ? colors.primary : colors.mutedForeground,
                },
              ]}
            >
              {m === "barcode" ? "Barcode" : "Ingredients"}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === "barcode" ? (
        <View style={styles.cameraContainer}>
          {!permission ? (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : !permission.granted ? (
            <View style={styles.centered}>
              <Feather name="camera-off" size={48} color={colors.mutedForeground} />
              <Text style={[styles.permText, { color: colors.foreground }]}>
                Camera access needed
              </Text>
              <Text
                style={[styles.permDesc, { color: colors.mutedForeground }]}
              >
                Allow camera to scan product barcodes
              </Text>
              <Pressable
                style={[
                  styles.permBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={requestPermission}
              >
                <Text style={styles.permBtnText}>Allow Camera</Text>
              </Pressable>
            </View>
          ) : fetchingBarcode ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text
                style={[styles.fetchText, { color: colors.mutedForeground }]}
              >
                Looking up product...
              </Text>
            </View>
          ) : (
            <View style={styles.cameraWrapper}>
              <CameraView
                style={StyleSheet.absoluteFillObject}
                facing="back"
                onBarcodeScanned={handleBarcodeScan}
                barcodeScannerSettings={{
                  barcodeTypes: [
                    "ean13",
                    "ean8",
                    "upc_a",
                    "upc_e",
                    "qr",
                  ],
                }}
              />
              <View style={styles.overlay}>
                <View style={styles.scanFrame}>
                  <View style={[styles.corner, styles.topLeft, { borderColor: colors.primary }]} />
                  <View style={[styles.corner, styles.topRight, { borderColor: colors.primary }]} />
                  <View style={[styles.corner, styles.bottomLeft, { borderColor: colors.primary }]} />
                  <View style={[styles.corner, styles.bottomRight, { borderColor: colors.primary }]} />
                </View>
                <Text style={styles.scanHint}>
                  Point at a product barcode
                </Text>
              </View>
              <Pressable
                style={[
                  styles.manualFallback,
                  { backgroundColor: "rgba(0,0,0,0.7)" },
                ]}
                onPress={() => setMode("manual")}
              >
                <Feather name="edit-3" size={14} color="#fff" />
                <Text style={styles.manualFallbackText}>
                  Enter manually
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={[
              styles.manualContent,
              { paddingBottom: bottomPadding + 20 },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Product Name
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                    color: colors.foreground,
                  },
                ]}
                placeholder="e.g. Chocolate Chip Cookies"
                placeholderTextColor={colors.mutedForeground}
                value={productName}
                onChangeText={setProductName}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Ingredients
              </Text>
              <Text
                style={[styles.sublabel, { color: colors.mutedForeground }]}
              >
                Paste or type the ingredient list from the packaging
              </Text>
              <TextInput
                style={[
                  styles.ingredientsInput,
                  {
                    backgroundColor: colors.input,
                    borderColor:
                      ingredients.length > 0
                        ? colors.primary
                        : colors.border,
                    color: colors.foreground,
                  },
                ]}
                placeholder="e.g. Wheat flour, Sugar, Cocoa butter, Salt, Vanilla..."
                placeholderTextColor={colors.mutedForeground}
                value={ingredients}
                onChangeText={setIngredients}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
              <Text
                style={[
                  styles.charCount,
                  { color: colors.mutedForeground },
                ]}
              >
                {ingredients.length} characters
              </Text>
            </View>

            {mutation.isError && (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.harmfulBg,
                    borderColor: colors.harmful,
                  },
                ]}
              >
                <Feather
                  name="alert-circle"
                  size={16}
                  color={colors.harmful}
                />
                <Text style={[styles.errorText, { color: colors.harmful }]}>
                  Analysis failed. Please try again.
                </Text>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.analyzeBtn,
                {
                  backgroundColor:
                    !ingredients.trim() || mutation.isPending
                      ? colors.muted
                      : colors.primary,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              onPress={handleAnalyze}
              disabled={!ingredients.trim() || mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.analyzeBtnText}>Analyzing...</Text>
                </>
              ) : (
                <>
                  <Feather name="zap" size={18} color="#fff" />
                  <Text style={styles.analyzeBtnText}>Analyze Ingredients</Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  cameraContainer: {
    flex: 1,
  },
  cameraWrapper: {
    flex: 1,
    position: "relative",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 16,
  },
  permText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  permDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  permBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  permBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  fetchText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    marginTop: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  scanFrame: {
    width: 240,
    height: 160,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanHint: {
    marginTop: 24,
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    overflow: "hidden",
  },
  manualFallback: {
    position: "absolute",
    bottom: 32,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  manualFallbackText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  manualContent: {
    padding: 20,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 6,
  },
  sublabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  ingredientsInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 140,
  },
  charCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
    marginTop: 4,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  analyzeBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
