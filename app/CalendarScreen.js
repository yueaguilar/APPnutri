import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Calendar } from "react-native-calendars";

export default function CalendarioPro({ historial }) {
  const [selectedDate, setSelectedDate] = useState(null);

  // 🔥 Generar marcado dinámico
  const markedDates = useMemo(() => {
    const hoy = new Date().toISOString().split("T")[0];

    const fechasMarcadas = {};

    Object.keys(historial || {}).forEach((fecha) => {
      const estado = historial[fecha]; 
      // estado puede ser: "excelente", "bien", "fallo"

      let color = "#4caf50"; // verde default

      if (estado === "bien") color = "#ff9800";
      if (estado === "fallo") color = "#f44336";

      fechasMarcadas[fecha] = {
        marked: true,
        dotColor: color,
      };
    });

    // 🔥 Resaltar hoy
    fechasMarcadas[hoy] = {
      ...(fechasMarcadas[hoy] || {}),
      selected: true,
      selectedColor: "#2196f3",
    };

    // 🔥 Resaltar seleccionado
    if (selectedDate) {
      fechasMarcadas[selectedDate] = {
        ...(fechasMarcadas[selectedDate] || {}),
        selected: true,
        selectedColor: "#673ab7",
      };
    }

    return fechasMarcadas;
  }, [historial, selectedDate]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📅 Historial Mensual</Text>

      <Calendar
        markedDates={markedDates}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        theme={{
          todayTextColor: "#2196f3",
          arrowColor: "#2196f3",
          selectedDayBackgroundColor: "#673ab7",
          textDayFontWeight: "500",
          textMonthFontWeight: "bold",
          textDayHeaderFontWeight: "600",
        }}
      />

      {/* 🔥 Leyenda */}
      <View style={styles.legend}>
        <Text style={{ color: "#4caf50" }}>● Excelente</Text>
        <Text style={{ color: "#ff9800" }}>● Aceptable</Text>
        <Text style={{ color: "#f44336" }}>● Fuera de meta</Text>
      </View>

      {selectedDate && (
        <Text style={styles.selectedInfo}>
          Día seleccionado: {selectedDate}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 15,
  },
  selectedInfo: {
    marginTop: 10,
    textAlign: "center",
    fontWeight: "600",
  },
});