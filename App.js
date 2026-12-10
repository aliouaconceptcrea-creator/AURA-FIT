/**
 * AURA FIT — Dashboard "WOW"
 * Version 100% compatible EXPO SNACK (snack.expo.dev)
 * → utilise react-native-svg (supporté nativement par Snack, pas de config requise)
 * → utilise l'API Animated native de React Native (pas de plugin Babel à ajouter,
 *   contrairement à react-native-reanimated)
 *
 * Pour tester : colle ce fichier tel quel dans l'éditeur App.js/App.tsx sur snack.expo.dev
 * Le QR code apparaît automatiquement à droite → scanne-le avec l'app Expo Go.
 *
 * Dépendances utilisées (déjà présentes par défaut dans le template Snack) :
 * react-native-svg, expo-blur, expo-linear-gradient
 *
 * Reconstruction du 10 décembre 2026 — le code original (juillet 2026) a été perdu,
 * seul l'en-tête avait survécu dans un e-mail. Cette version reprend ses choix
 * techniques et sa structure : tokens de design, anneaux SVG animés, glassmorphism.
 */

import React, { useMemo, useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
  Animated,
  Easing,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

// ---------------------------------------------------------------------------
// 1. TOKENS DE DESIGN
// ---------------------------------------------------------------------------
const TOKENS = {
  colors: {
    background: "#0B0B12",
    surface: "#14141F",
    surfaceElevated: "#1C1C2B",
    cardBorder: "rgba(255,255,255,0.08)",
    text: "#F5F5FA",
    textMuted: "#9A9AB0",
    textFaint: "#6B6B82",
    primary: "#7C5CFF",
    primarySoft: "#A78BFA",
    accent: "#22D3EE",
    success: "#34D399",
    warning: "#FBBF24",
    danger: "#F87171",
    ringMove: "#7C5CFF",
    ringTrain: "#22D3EE",
    ringStand: "#34D399",
  },
  spacing: { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 },
  radius: { sm: 12, md: 18, lg: 26, pill: 999 },
  font: { display: 30, title: 20, body: 15, caption: 12 },
};

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CONTENT_WIDTH = SCREEN_WIDTH - TOKENS.spacing.md * 2;

// ---------------------------------------------------------------------------
// 2. DONNÉES DÉMO (à brancher ensuite sur Firebase / une vraie source)
// ---------------------------------------------------------------------------
const RINGS = [
  { key: "move", label: "Bouger", value: 620, goal: 800, unit: "kcal", color: TOKENS.colors.ringMove },
  { key: "train", label: "S'entraîner", value: 38, goal: 45, unit: "min", color: TOKENS.colors.ringTrain },
  { key: "stand", label: "Se lever", value: 9, goal: 12, unit: "h", color: TOKENS.colors.ringStand },
];

const WEEK = [
  { day: "Lun", value: 0.55 },
  { day: "Mar", value: 0.8 },
  { day: "Mer", value: 0.4 },
  { day: "Jeu", value: 0.95 },
  { day: "Ven", value: 0.65 },
  { day: "Sam", value: 1.0 },
  { day: "Dim", value: 0.35 },
];

const WORKOUTS = [
  { id: "1", title: "Full Body Express", meta: "32 min · Intensité moyenne", tag: "Force", progress: 0.7, color: TOKENS.colors.primary },
  { id: "2", title: "Haut du corps", meta: "45 min · Intensité élevée", tag: "Musculation", progress: 0.25, color: TOKENS.colors.accent },
  { id: "3", title: "Mobilité & gainage", meta: "20 min · Récupération", tag: "Bien-être", progress: 0, color: TOKENS.colors.success },
];

const NAV = ["Accueil", "Séances", "Stats", "Profil"];

// ---------------------------------------------------------------------------
// 3. ANNEAU SVG ANIMÉ (Animated natif uniquement)
// ---------------------------------------------------------------------------
function Ring({ size, stroke, progress, color, delay }) {
  const animated = useRef(new Animated.Value(0)).current;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    Animated.timing(animated, {
      toValue: progress,
      duration: 1200,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const strokeDashoffset = animated.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, circumference * (1 - progress)],
  });

  const AnimatedCircle = Animated.createAnimatedComponent(Circle);

  return (
    <Svg width={size} height={size}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={stroke}
        fill="none"
      />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        rotation={-90}
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
}

function AnimatedBar({ value, delay, color }) {
  const animated = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(animated, {
      toValue: value,
      duration: 900,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value]);
  const height = animated.interpolate({ inputRange: [0, 1], outputRange: [8, 96] });
  return <Animated.View style={[styles.bar, { height, backgroundColor: color }]} />;
}

// ---------------------------------------------------------------------------
// 4. ÉCRAN PRINCIPAL
// ---------------------------------------------------------------------------
export default function App() {
  const [activeTab, setActiveTab] = useState("Accueil");
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const totalProgress = useMemo(
    () =>
      Math.round(
        (RINGS.reduce((sum, r) => sum + r.value / r.goal, 0) / RINGS.length) * 100
      ),
    []
  );

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={["#17122E", TOKENS.colors.background, "#0B0B12"]}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[styles.container, { opacity: fade, transform: [{ translateY: rise }] }]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* En-tête */}
          <View style={styles.header}>
            <View>
              <Text style={styles.date}>{today}</Text>
              <Text style={styles.greeting}>Bonjour, champion 👋</Text>
            </View>
            <Pressable style={styles.avatar} onPress={() => setActiveTab("Profil")}>
              <Text style={styles.avatarText}>M</Text>
              <View style={styles.dot} />
            </Pressable>
          </View>

          {/* Carte héro — anneaux */}
          <LinearGradient
            colors={["#7C5CFF", "#4C2FD9"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroLabel}>Objectif du jour</Text>
                <Text style={styles.heroValue}>{totalProgress}% complété</Text>
              </View>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>🔥 Série de 6 jours</Text>
              </View>
            </View>
            <View style={styles.ringsRow}>
              <View style={styles.rings}>
                {RINGS.map((ring, i) => (
                  <View key={ring.key} style={[styles.ringSlot, { zIndex: RINGS.length - i }]}>
                    <Ring
                      size={150 - i * 34}
                      stroke={11}
                      progress={ring.value / ring.goal}
                      color={ring.color}
                      delay={200 + i * 150}
                    />
                  </View>
                ))}
                <View style={styles.ringsCenter}>
                  <Text style={styles.ringsCenterValue}>
                    {RINGS[0].value}
                    <Text style={styles.ringsCenterUnit}>/{RINGS[0].goal}</Text>
                  </Text>
                  <Text style={styles.ringsCenterLabel}>kcal</Text>
                </View>
              </View>
              <View style={styles.legend}>
                {RINGS.map((ring) => (
                  <View key={ring.key} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: ring.color }]} />
                    <Text style={styles.legendLabel}>{ring.label}</Text>
                    <Text style={styles.legendValue}>
                      {ring.value}/{ring.goal} {ring.unit}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </LinearGradient>

          {/* Statistiques rapides */}
          <View style={styles.statsRow}>
            {[
              { label: "Pas", value: "8 432" },
              { label: "FC moy.", value: "72 bpm" },
              { label: "Sommeil", value: "7 h 12" },
            ].map((stat) => (
              <BlurView key={stat.label} intensity={40} tint="dark" style={styles.statCard}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </BlurView>
            ))}
          </View>

          {/* Semaine */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ta semaine</Text>
            <Text style={styles.sectionLink}>Voir tout →</Text>
          </View>
          <View style={styles.chartCard}>
            <View style={styles.chart}>
              {WEEK.map((d, i) => (
                <View key={d.day} style={styles.chartCol}>
                  <AnimatedBar
                    value={d.value}
                    delay={150 + i * 80}
                    color={i === 5 ? TOKENS.colors.primary : "rgba(124,92,255,0.35)"}
                  />
                  <Text style={styles.chartDay}>{d.day}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Séances */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Séances du jour</Text>
            <Text style={styles.sectionLink}>+ Ajouter</Text>
          </View>
          {WORKOUTS.map((w) => (
            <Pressable
              key={w.id}
              onPress={() => setSelectedWorkout(selectedWorkout === w.id ? null : w.id)}
              style={[
                styles.workoutCard,
                selectedWorkout === w.id && styles.workoutCardSelected,
              ]}
            >
              <View style={[styles.workoutIcon, { backgroundColor: `${w.color}22` }]}>
                <Text style={styles.workoutEmoji}>💪</Text>
              </View>
              <View style={styles.workoutInfo}>
                <Text style={styles.workoutTitle}>{w.title}</Text>
                <Text style={styles.workoutMeta}>{w.meta}</Text>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.round(w.progress * 100)}%`, backgroundColor: w.color },
                    ]}
                  />
                </View>
              </View>
              <Text style={styles.workoutTag}>{w.tag}</Text>
            </Pressable>
          ))}
          {selectedWorkout && (
            <BlurView intensity={50} tint="dark" style={styles.ctaBox}>
              <Text style={styles.ctaText}>Prêt à lancer ta séance ?</Text>
              <Pressable style={styles.ctaButton}>
                <Text style={styles.ctaButtonText}>Démarrer ▶</Text>
              </Pressable>
            </BlurView>
          )}
          <View style={{ height: 110 }} />
        </ScrollView>

        {/* Navigation flottante */}
        <BlurView intensity={60} tint="dark" style={styles.nav}>
          {NAV.map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.navItem, activeTab === tab && styles.navItemActive]}
            >
              <Text style={[styles.navText, activeTab === tab && styles.navTextActive]}>
                {tab}
              </Text>
            </Pressable>
          ))}
        </BlurView>
      </Animated.View>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// 5. STYLES
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: TOKENS.colors.background },
  container: { flex: 1 },
  scroll: { paddingHorizontal: TOKENS.spacing.md, paddingTop: TOKENS.spacing.sm },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: TOKENS.spacing.lg,
  },
  date: { color: TOKENS.colors.textMuted, fontSize: TOKENS.font.caption, textTransform: "capitalize" },
  greeting: { color: TOKENS.colors.text, fontSize: TOKENS.font.display, fontWeight: "800", marginTop: 2 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: TOKENS.radius.pill,
    backgroundColor: TOKENS.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 20, fontWeight: "800" },
  dot: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: TOKENS.colors.success,
    borderWidth: 2,
    borderColor: TOKENS.colors.background,
  },
  hero: { borderRadius: TOKENS.radius.lg, padding: TOKENS.spacing.md, marginBottom: TOKENS.spacing.md },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  heroLabel: { color: "rgba(255,255,255,0.75)", fontSize: TOKENS.font.caption },
  heroValue: { color: "#fff", fontSize: TOKENS.font.title, fontWeight: "800", marginTop: 2 },
  heroBadge: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: TOKENS.radius.pill,
  },
  heroBadgeText: { color: "#fff", fontSize: TOKENS.font.caption, fontWeight: "700" },
  ringsRow: { flexDirection: "row", alignItems: "center", marginTop: TOKENS.spacing.md },
  rings: { width: 150, height: 150, alignItems: "center", justifyContent: "center" },
  ringSlot: { position: "absolute" },
  ringsCenter: { alignItems: "center" },
  ringsCenterValue: { color: "#fff", fontSize: 22, fontWeight: "800" },
  ringsCenterUnit: { fontSize: 13, fontWeight: "600", color: "rgba(255,255,255,0.7)" },
  ringsCenterLabel: { color: "rgba(255,255,255,0.75)", fontSize: TOKENS.font.caption },
  legend: { flex: 1, marginLeft: TOKENS.spacing.md, gap: 10 },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { color: "#fff", fontSize: 13, fontWeight: "600", flex: 1 },
  legendValue: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: TOKENS.spacing.md },
  statCard: {
    flex: 1,
    borderRadius: TOKENS.radius.md,
    padding: TOKENS.spacing.md,
    borderWidth: 1,
    borderColor: TOKENS.colors.cardBorder,
    overflow: "hidden",
  },
  statValue: { color: TOKENS.colors.text, fontSize: 18, fontWeight: "800" },
  statLabel: { color: TOKENS.colors.textMuted, fontSize: TOKENS.font.caption, marginTop: 2 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: TOKENS.spacing.sm,
    marginTop: TOKENS.spacing.sm,
  },
  sectionTitle: { color: TOKENS.colors.text, fontSize: TOKENS.font.title, fontWeight: "800" },
  sectionLink: { color: TOKENS.colors.primarySoft, fontSize: 13, fontWeight: "700" },
  chartCard: {
    backgroundColor: TOKENS.colors.surface,
    borderRadius: TOKENS.radius.md,
    borderWidth: 1,
    borderColor: TOKENS.colors.cardBorder,
    padding: TOKENS.spacing.md,
    marginBottom: TOKENS.spacing.sm,
  },
  chart: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", height: 130 },
  chartCol: { alignItems: "center", gap: 8, flex: 1 },
  bar: { width: 22, borderRadius: 11 },
  chartDay: { color: TOKENS.colors.textMuted, fontSize: TOKENS.font.caption },
  workoutCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: TOKENS.colors.surface,
    borderRadius: TOKENS.radius.md,
    borderWidth: 1,
    borderColor: TOKENS.colors.cardBorder,
    padding: TOKENS.spacing.md,
    marginBottom: TOKENS.spacing.sm,
  },
  workoutCardSelected: { borderColor: TOKENS.colors.primary },
  workoutIcon: {
    width: 48,
    height: 48,
    borderRadius: TOKENS.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  workoutEmoji: { fontSize: 22 },
  workoutInfo: { flex: 1, gap: 4 },
  workoutTitle: { color: TOKENS.colors.text, fontSize: TOKENS.font.body, fontWeight: "700" },
  workoutMeta: { color: TOKENS.colors.textMuted, fontSize: TOKENS.font.caption },
  progressTrack: { height: 5, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  workoutTag: { color: TOKENS.colors.textFaint, fontSize: 11, fontWeight: "700" },
  ctaBox: {
    borderRadius: TOKENS.radius.md,
    borderWidth: 1,
    borderColor: TOKENS.colors.cardBorder,
    padding: TOKENS.spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    overflow: "hidden",
    marginTop: TOKENS.spacing.sm,
  },
  ctaText: { color: TOKENS.colors.text, fontWeight: "700" },
  ctaButton: {
    backgroundColor: TOKENS.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: TOKENS.radius.pill,
  },
  ctaButtonText: { color: "#fff", fontWeight: "800" },
  nav: {
    position: "absolute",
    left: TOKENS.spacing.md,
    right: TOKENS.spacing.md,
    bottom: TOKENS.spacing.lg,
    flexDirection: "row",
    borderRadius: TOKENS.radius.pill,
    borderWidth: 1,
    borderColor: TOKENS.colors.cardBorder,
    padding: 6,
    overflow: "hidden",
  },
  navItem: { flex: 1, paddingVertical: 10, borderRadius: TOKENS.radius.pill, alignItems: "center" },
  navItemActive: { backgroundColor: TOKENS.colors.primary },
  navText: { color: TOKENS.colors.textMuted, fontSize: 13, fontWeight: "700" },
  navTextActive: { color: "#fff" },
});
