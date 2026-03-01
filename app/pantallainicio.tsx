import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import * as Notifications from "expo-notifications";
import { db } from "../services/firebase";
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { Calendar } from "react-native-calendars";

const screenWidth = Dimensions.get("window").width;

export default function HomeScreen({ route }) {
  const datosUsuario = route?.params?.datosUsuario;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [historial, setHistorial] = useState({});
  const [racha, setRacha] = useState(0);

  if (!datosUsuario) {
    return (
      <View style={styles.container}>
        <Text>No se encontraron datos del usuario.</Text>
      </View>
    );
  }

  // 🔥 Cálculo de calorías
  const kcalConsumidas = datosUsuario.dieta?.nutrients?.calories || 0;
  const kcalObjetivo = datosUsuario.kcalObjetivo || 0;
  const kcalLibres = kcalObjetivo - kcalConsumidas;
  const progreso = kcalObjetivo > 0 ? kcalConsumidas / kcalObjetivo : 0;

  // ==============================
  // 🔥 ANIMACIÓN BARRA
  // ==============================

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progreso,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [progreso]);

  const widthInterpolated = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const getProgressColor = () => {
    if (progreso < 0.5) return "#4caf50";
    if (progreso < 0.8) return "#ff9800";
    return "#f44336";
  };

  // ==============================
  // 🔥 SISTEMA DE RACHA
  // ==============================

  useEffect(() => {
    const hoy = new Date().toISOString().split("T")[0];

    if (kcalLibres >= 0) {
      setHistorial((prev) => ({
        ...prev,
        [hoy]: { marked: true, dotColor: "green" },
      }));
    }

    // Calcular racha simple
    let contador = 0;
    let fecha = new Date();

    while (true) {
      const fechaStr = fecha.toISOString().split("T")[0];
      if (historial[fechaStr]) {
        contador++;
        fecha.setDate(fecha.getDate() - 1);
      } else break;
    }

    setRacha(contador);

  }, [kcalLibres]);

  // ==============================
  // 🔥 HISTORIAL SEMANAL (GRÁFICO SIMPLE)
  // ==============================

  const semana = Array.from({ length: 7 }).map((_, i) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - (6 - i));
    const fechaStr = fecha.toISOString().split("T")[0];

    return {
      fecha: fechaStr,
      cumplido: historial[fechaStr] ? true : false,
    };
  });

  // ==============================
  // 🔥 NOTIFICACIÓN ADAPTATIVA
  // ==============================

  useEffect(() => {
    async function configurarNotificaciones() {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") return;

      await Notifications.cancelAllScheduledNotificationsAsync();

      if (kcalLibres <= 0) return;

      let mensajeExtra =
        racha >= 3
          ? "🔥 ¡Excelente racha! Sigue así"
          : "💪 Hoy es un buen día para empezar";

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Hora de registrar tu comida 🍎`,
          body: `${mensajeExtra}\nTe quedan ${kcalLibres} kcal`,
          sound: true,
        },
        trigger: { seconds: 120 },
      });
    }

    configurarNotificaciones();
  }, [racha]);

  // ==============================
  // UI
  // ==============================

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Resumen del Usuario</Text>

      {/* 🔥 Racha */}
      <View style={styles.streakCard}>
        <Text style={styles.streakText}>🔥 Racha actual: {racha} días</Text>
      </View>

      {/* 🔥 Barra Progreso */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          {kcalConsumidas} / {kcalObjetivo} kcal
        </Text>
        <View style={styles.progressBarBackground}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: widthInterpolated,
                backgroundColor: getProgressColor(),
              },
            ]}
          />
        </View>
      </View>

      {/* 🔥 Historial semanal gráfico */}
      <Text style={styles.subtitle}>Progreso semanal</Text>
      <View style={styles.weekContainer}>
        {semana.map((dia, index) => (
          <View
            key={index}
            style={[
              styles.dayBar,
              {
                height: dia.cumplido ? 60 : 20,
                backgroundColor: dia.cumplido ? "#4caf50" : "#ddd",
              },
            ]}
          />
        ))}
      </View>

      {/* 🔥 Calendario */}
      <Text style={styles.subtitle}>Historial mensual;</Text>
      <CalendarioPro historial={historial}/>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 15,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 18,
    marginTop: 20,
    marginBottom: 10,
    fontWeight: "600",
  },
  streakCard: {
    backgroundColor: "#fff3e0",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: "center",
  },
  streakText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ff6f00",
  },
  progressContainer: {
    marginTop: 10,
  },
  progressText: {
    marginBottom: 5,
    fontWeight: "600",
  },
  progressBarBackground: {
    height: 20,
    backgroundColor: "#ddd",
    borderRadius: 10,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 10,
  },
  weekContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 20,
  },
  dayBar: {
    width: screenWidth / 10,
    borderRadius: 8,
  },
});