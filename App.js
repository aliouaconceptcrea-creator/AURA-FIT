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
 *
 * V1.1 (10 décembre 2026) : bibliothèque de séances avec minuteur intégré.
 * Onglet « Séances » : catalogue, fiche séance, minuteur exercice par exercice
 * (travail / repos, séries, pause, suivant, arrêt).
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

// ---------------------------------------------------------------------------
// 2b. BIBLIOTHÈQUE DE SÉANCES — V1.1
// Chaque exercice : sets × travail (secondes) + repos (secondes) entre séries.
// ---------------------------------------------------------------------------
const WORKOUT_LIBRARY = [
  {
    id: "full-body",
    title: "Full Body Express",
    tag: "Force",
    level: "Tous niveaux",
    durationMin: 32,
    color: TOKENS.colors.primary,
    emoji: "💪",
    description: "Un tour complet du corps en 32 minutes, sans matériel lourd.",
    exercises: [
      { name: "Squats", sets: 3, workSec: 45, restSec: 30 },
      { name: "Pompes", sets: 3, workSec: 40, restSec: 30 },
      { name: "Fentes avant", sets: 3, workSec: 45, restSec: 30 },
      { name: "Rowing haltères", sets: 3, workSec: 45, restSec: 30 },
      { name: "Planche", sets: 3, workSec: 40, restSec: 30 },
    ],
  },
  {
    id: "haut-du-corps",
    title: "Haut du corps",
    tag: "Musculation",
    level: "Intermédiaire",
    durationMin: 45,
    color: TOKENS.colors.accent,
    emoji: "🏋️",
    description: "Pectoraux, dos, épaules et bras : la séance complète du haut du corps.",
    exercises: [
      { name: "Développé couché", sets: 4, workSec: 50, restSec: 45 },
      { name: "Tractions", sets: 3, workSec: 40, restSec: 45 },
      { name: "Développé militaire", sets: 3, workSec: 45, restSec: 45 },
      { name: "Rowing barre", sets: 3, workSec: 45, restSec: 45 },
      { name: "Curl biceps", sets: 3, workSec: 40, restSec: 30 },
      { name: "Dips", sets: 3, workSec: 40, restSec: 30 },
    ],
  },
  {
    id: "bas-du-corps",
    title: "Bas du corps",
    tag: "Force",
    level: "Intermédiaire",
    durationMin: 40,
    color: TOKENS.colors.warning,
    emoji: "🦵",
    description: "Jambes et fessiers : squats, fentes et gainage du bas du corps.",
    exercises: [
      { name: "Squat goblet", sets: 4, workSec: 50, restSec: 45 },
      { name: "Fentes marchées", sets: 3, workSec: 45, restSec: 40 },
      { name: "Soulevé de terre roumain", sets: 3, workSec: 50, restSec: 45 },
      { name: "Hip thrust", sets: 3, workSec: 45, restSec: 40 },
      { name: "Mollets debout", sets: 3, workSec: 40, restSec: 30 },
    ],
  },
  {
    id: "hiit",
    title: "HIIT Brûle-graisses",
    tag: "Cardio",
    level: "Avancé",
    durationMin: 25,
    color: TOKENS.colors.danger,
    emoji: "🔥",
    description: "25 minutes intenses : 40 secondes d'effort, 20 secondes de repos.",
    exercises: [
      { name: "Burpees", sets: 3, workSec: 40, restSec: 20 },
      { name: "Mountain climbers", sets: 3, workSec: 40, restSec: 20 },
      { name: "Jump squats", sets: 3, workSec: 40, restSec: 20 },
      { name: "Corde à sauter", sets: 3, workSec: 40, restSec: 20 },
      { name: "Gainage dynamique", sets: 3, workSec: 40, restSec: 20 },
    ],
  },
  {
    id: "mobilite",
    title: "Mobilité & gainage",
    tag: "Bien-être",
    level: "Tous niveaux",
    durationMin: 20,
    color: TOKENS.colors.success,
    emoji: "🧘",
    description: "Récupération douce : mobilité articulaire et gainage profond.",
    exercises: [
      { name: "Chat-vache", sets: 2, workSec: 45, restSec: 15 },
      { name: "Planche", sets: 3, workSec: 45, restSec: 20 },
      { name: "Pont fessier", sets: 3, workSec: 40, restSec: 20 },
      { name: "Étirement hanches", sets: 2, workSec: 45, restSec: 15 },
      { name: "Respiration profonde", sets: 2, workSec: 60, restSec: 15 },
    ],
  },
  {
    id: "dos-abdos",
    title: "Dos & abdos",
    tag: "Musculation",
    level: "Tous niveaux",
    durationMin: 35,
    color: TOKENS.colors.primarySoft,
    emoji: "🎯",
    description: "Un dos solide et une sangle abdominale en béton.",
    exercises: [
      { name: "Rowing haltères", sets: 4, workSec: 45, restSec: 40 },
      { name: "Superman", sets: 3, workSec: 40, restSec: 30 },
      { name: "Crunch", sets: 3, workSec: 45, restSec: 30 },
      { name: "Relevé de jambes", sets: 3, workSec: 40, restSec: 30 },
      { name: "Planche latérale", sets: 3, workSec: 35, restSec: 30 },
    ],
  },
];

// Transforme une séance en liste d'étapes chronométrées (travail / repos).
function buildSteps(workout) {
  const steps = [];
  workout.exercises.forEach((ex, exIndex) => {
    for (let set = 1; set <= ex.sets; set++) {
      steps.push({
        type: "work",
        exercise: ex.name,
        exerciseIndex: exIndex,
        set,
        sets: ex.sets,
        duration: ex.workSec,
      });
      const isLastStep =
        exIndex === workout.exercises.length - 1 && set === ex.sets;
      if (!isLastStep) {
        steps.push({
          type: "rest",
          exercise: ex.name,
          exerciseIndex: exIndex,
          set,
          sets: ex.sets,
          duration: ex.restSec,
        });
      }
    }
  });
  return steps;
}

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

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
  // V1.1 — navigation bibliothèque / minuteur
  const [libraryWorkout, setLibraryWorkout] = useState(null); // fiche séance ouverte
  const [timer, setTimer] = useState(null); // { workout, steps, stepIndex, secondsLeft, running, done }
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

  // Minuteur : décompte chaque seconde quand il tourne.
  useEffect(() => {
    if (!timer || !timer.running || timer.done) return undefined;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (!prev || !prev.running || prev.done) return prev;
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextIndex = prev.stepIndex + 1;
        if (nextIndex >= prev.steps.length) {
          return { ...prev, secondsLeft: 0, running: false, done: true };
        }
        return {
          ...prev,
          stepIndex: nextIndex,
          secondsLeft: prev.steps[nextIndex].duration,
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timer?.running, timer?.done, timer?.stepIndex]);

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

  const startTimer = (workout) => {
    const steps = buildSteps(workout);
    setTimer({
      workout,
      steps,
      stepIndex: 0,
      secondsLeft: steps[0].duration,
      running: true,
      done: false,
    });
  };

  const currentStep = timer && !timer.done ? timer.steps[timer.stepIndex] : null;
  const timerProgress = timer
    ? timer.done
      ? 1
      : timer.stepIndex / timer.steps.length
    : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={["#17122E", TOKENS.colors.background, "#0B0B12"]}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[styles.container, { opacity: fade, transform: [{ translateY: rise }] }]}>
        {timer ? (
          /* ---------------- MINUTEUR (V1.1) ---------------- */
          <View style={styles.timerScreen}>
            <View style={styles.timerHeader}>
              <Pressable onPress={() => setTimer(null)}>
                <Text style={styles.backLink}>← Quitter</Text>
              </Pressable>
              <Text style={styles.timerWorkoutTitle}>{timer.workout.title}</Text>
              <View style={{ width: 60 }} />
            </View>

            <View style={styles.progressTrackBig}>
              <View style={[styles.progressFillBig, { width: `${Math.round(timerProgress * 100)}%` }]} />
            </View>
            <Text style={styles.timerStepCount}>
              Étape {timer.done ? timer.steps.length : timer.stepIndex + 1} / {timer.steps.length}
            </Text>

            {timer.done ? (
              <View style={styles.timerDone}>
                <Text style={styles.timerDoneEmoji}>🎉</Text>
                <Text style={styles.timerDoneTitle}>Séance terminée !</Text>
                <Text style={styles.timerDoneText}>
                  Bravo, tu as terminé « {timer.workout.title} ».
                </Text>
                <Pressable style={styles.ctaButtonBig} onPress={() => setTimer(null)}>
                  <Text style={styles.ctaButtonText}>Retour aux séances</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.timerBody}>
                <View
                  style={[
                    styles.timerPhaseBadge,
                    currentStep.type === "rest" && styles.timerPhaseBadgeRest,
                  ]}
                >
                  <Text style={styles.timerPhaseText}>
                    {currentStep.type === "rest" ? "😮‍💨 Repos" : "💪 En effort"}
                  </Text>
                </View>
                <Text style={styles.timerExercise}>{currentStep.exercise}</Text>
                <Text style={styles.timerSet}>
                  Série {currentStep.set} / {currentStep.sets}
                </Text>
                <Text
                  style={[
                    styles.timerClock,
                    currentStep.type === "rest" && styles.timerClockRest,
                  ]}
                >
                  {formatTime(timer.secondsLeft)}
                </Text>
                <Text style={styles.timerNext}>
                  {timer.stepIndex + 1 < timer.steps.length
                    ? `Ensuite : ${timer.steps[timer.stepIndex + 1].type === "rest" ? "repos" : timer.steps[timer.stepIndex + 1].exercise}`
                    : "Dernière étape, tiens bon !"}
                </Text>

                <View style={styles.timerControls}>
                  <Pressable
                    style={styles.timerButton}
                    onPress={() => setTimer((p) => ({ ...p, running: !p.running }))}
                  >
                    <Text style={styles.timerButtonText}>
                      {timer.running ? "⏸ Pause" : "▶ Reprendre"}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.timerButton, styles.timerButtonSecondary]}
                    onPress={() => {
                      const nextIndex = timer.stepIndex + 1;
                      if (nextIndex >= timer.steps.length) {
                        setTimer((p) => ({ ...p, secondsLeft: 0, running: false, done: true }));
                      } else {
                        setTimer((p) => ({
                          ...p,
                          stepIndex: nextIndex,
                          secondsLeft: p.steps[nextIndex].duration,
                        }));
                      }
                    }}
                  >
                    <Text style={styles.timerButtonText}>Suivant ⏭</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        ) : libraryWorkout ? (
          /* ---------------- FICHE SÉANCE (V1.1) ---------------- */
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <Pressable onPress={() => setLibraryWorkout(null)}>
              <Text style={styles.backLink}>← Toutes les séances</Text>
            </Pressable>
            <LinearGradient
              colors={[libraryWorkout.color, "#4C2FD9"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.detailHero}
            >
              <Text style={styles.detailEmoji}>{libraryWorkout.emoji}</Text>
              <Text style={styles.detailTitle}>{libraryWorkout.title}</Text>
              <Text style={styles.detailMeta}>
                {libraryWorkout.durationMin} min · {libraryWorkout.level} · {libraryWorkout.tag}
              </Text>
              <Text style={styles.detailDesc}>{libraryWorkout.description}</Text>
            </LinearGradient>

            <Text style={styles.sectionTitle}>Exercices ({libraryWorkout.exercises.length})</Text>
            {libraryWorkout.exercises.map((ex, i) => (
              <View key={ex.name} style={styles.exerciseRow}>
                <View style={styles.exerciseNum}>
                  <Text style={styles.exerciseNumText}>{i + 1}</Text>
                </View>
                <View style={styles.exerciseInfo}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseMeta}>
                    {ex.sets} séries · {ex.workSec}s d'effort · {ex.restSec}s de repos
                  </Text>
                </View>
              </View>
            ))}

            <Pressable style={styles.ctaButtonBig} onPress={() => startTimer(libraryWorkout)}>
              <Text style={styles.ctaButtonText}>▶ Démarrer la séance</Text>
            </Pressable>
            <View style={{ height: 110 }} />
          </ScrollView>
        ) : activeTab === "Séances" ? (
          /* ---------------- BIBLIOTHÈQUE (V1.1) ---------------- */
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <Text style={styles.pageTitle}>Bibliothèque de séances</Text>
            <Text style={styles.pageSubtitle}>
              {WORKOUT_LIBRARY.length} séances · choisis-en une et lance le minuteur.
            </Text>
            {WORKOUT_LIBRARY.map((w) => (
              <Pressable key={w.id} onPress={() => setLibraryWorkout(w)} style={styles.libraryCard}>
                <View style={[styles.workoutIcon, { backgroundColor: `${w.color}22` }]}>
                  <Text style={styles.workoutEmoji}>{w.emoji}</Text>
                </View>
                <View style={styles.workoutInfo}>
                  <Text style={styles.workoutTitle}>{w.title}</Text>
                  <Text style={styles.workoutMeta}>
                    {w.durationMin} min · {w.level} · {w.exercises.length} exercices
                  </Text>
                  <View style={styles.tagRow}>
                    <View style={[styles.tag, { backgroundColor: `${w.color}22` }]}>
                      <Text style={[styles.tagText, { color: w.color }]}>{w.tag}</Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
            <View style={{ height: 110 }} />
          </ScrollView>
        ) : (
          /* ---------------- ACCUEIL (dashboard) ---------------- */
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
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

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Séances du jour</Text>
              <Pressable onPress={() => setActiveTab("Séances")}>
                <Text style={styles.sectionLink}>Tout voir →</Text>
              </Pressable>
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
                <Pressable
                  style={styles.ctaButton}
                  onPress={() => {
                    const match = WORKOUT_LIBRARY.find(
                      (w) => w.title === WORKOUTS.find((x) => x.id === selectedWorkout).title
                    );
                    if (match) startTimer(match);
                  }}
                >
                  <Text style={styles.ctaButtonText}>Démarrer ▶</Text>
                </Pressable>
              </BlurView>
            )}
            <View style={{ height: 110 }} />
          </ScrollView>
        )}

        {/* Navigation flottante — masquée pendant le minuteur */}
        {!timer && (
          <BlurView intensity={60} tint="dark" style={styles.nav}>
            {NAV.map((tab) => (
              <Pressable
                key={tab}
                onPress={() => {
                  setActiveTab(tab);
                  setLibraryWorkout(null);
                }}
                style={[styles.navItem, activeTab === tab && styles.navItemActive]}
              >
                <Text style={[styles.navText, activeTab === tab && styles.navTextActive]}>
                  {tab}
                </Text>
              </Pressable>
            ))}
          </BlurView>
        )}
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
  ctaButtonBig: {
    backgroundColor: TOKENS.colors.primary,
    paddingVertical: 16,
    borderRadius: TOKENS.radius.pill,
    alignItems: "center",
    marginTop: TOKENS.spacing.md,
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
  // V1.1 — bibliothèque
  pageTitle: { color: TOKENS.colors.text, fontSize: 26, fontWeight: "800", marginBottom: 4 },
  pageSubtitle: { color: TOKENS.colors.textMuted, fontSize: 13, marginBottom: TOKENS.spacing.md },
  libraryCard: {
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
  tagRow: { flexDirection: "row", marginTop: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: TOKENS.radius.pill },
  tagText: { fontSize: 11, fontWeight: "800" },
  chevron: { color: TOKENS.colors.textFaint, fontSize: 24, fontWeight: "700" },
  backLink: { color: TOKENS.colors.primarySoft, fontSize: 14, fontWeight: "700", marginBottom: TOKENS.spacing.md },
  detailHero: { borderRadius: TOKENS.radius.lg, padding: TOKENS.spacing.md, marginBottom: TOKENS.spacing.md },
  detailEmoji: { fontSize: 36 },
  detailTitle: { color: "#fff", fontSize: 24, fontWeight: "800", marginTop: 8 },
  detailMeta: { color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: "600", marginTop: 4 },
  detailDesc: { color: "rgba(255,255,255,0.9)", fontSize: 14, marginTop: 10, lineHeight: 20 },
  exerciseRow: {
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
  exerciseNum: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: TOKENS.colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseNumText: { color: TOKENS.colors.primarySoft, fontWeight: "800" },
  exerciseInfo: { flex: 1, gap: 2 },
  exerciseName: { color: TOKENS.colors.text, fontSize: TOKENS.font.body, fontWeight: "700" },
  exerciseMeta: { color: TOKENS.colors.textMuted, fontSize: TOKENS.font.caption },
  // V1.1 — minuteur
  timerScreen: { flex: 1, paddingHorizontal: TOKENS.spacing.md, paddingTop: TOKENS.spacing.sm },
  timerHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: TOKENS.spacing.md },
  timerWorkoutTitle: { color: TOKENS.colors.text, fontSize: 15, fontWeight: "800" },
  progressTrackBig: { height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" },
  progressFillBig: { height: "100%", borderRadius: 4, backgroundColor: TOKENS.colors.primary },
  timerStepCount: { color: TOKENS.colors.textMuted, fontSize: TOKENS.font.caption, marginTop: 8, textAlign: "center" },
  timerBody: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  timerPhaseBadge: {
    backgroundColor: TOKENS.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: TOKENS.radius.pill,
  },
  timerPhaseBadgeRest: { backgroundColor: TOKENS.colors.success },
  timerPhaseText: { color: "#fff", fontWeight: "800", fontSize: 14 },
  timerExercise: { color: TOKENS.colors.text, fontSize: 26, fontWeight: "800", textAlign: "center" },
  timerSet: { color: TOKENS.colors.textMuted, fontSize: 14 },
  timerClock: { color: TOKENS.colors.text, fontSize: 84, fontWeight: "800", fontVariant: ["tabular-nums"] },
  timerClockRest: { color: TOKENS.colors.success },
  timerNext: { color: TOKENS.colors.textFaint, fontSize: 13 },
  timerControls: { flexDirection: "row", gap: 12, marginTop: TOKENS.spacing.lg },
  timerButton: {
    backgroundColor: TOKENS.colors.primary,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: TOKENS.radius.pill,
  },
  timerButtonSecondary: { backgroundColor: TOKENS.colors.surfaceElevated, borderWidth: 1, borderColor: TOKENS.colors.cardBorder },
  timerButtonText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  timerDone: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  timerDoneEmoji: { fontSize: 64 },
  timerDoneTitle: { color: TOKENS.colors.text, fontSize: 26, fontWeight: "800" },
  timerDoneText: { color: TOKENS.colors.textMuted, fontSize: 15, textAlign: "center" },
});
