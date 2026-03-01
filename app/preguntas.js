import { useState } from "react";
import {
    Alert,
    Button,
    ScrollView,
    StyleSheet,
    Text,
    TextInput
} from "react-native";

import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { obtenerDietaPersonalizada } from "../services/nutritionApi";

export default function QuestionsScreen({ navigation }) {
  const [edad, setEdad] = useState("");
  const [peso, setPeso] = useState("");
  const [enfermedad, setEnfermedad] = useState("");
  const [meta, setMeta] = useState("");

  const calcularKcal = (peso, meta) => {
    let base = peso * 22;

    if (meta.toLowerCase() === "bajar peso") return base - 300;
    if (meta.toLowerCase() === "ganar músculo") return base + 300;

    return base;
  };

  const guardarDatos = async () => {
    if (!edad || !peso || !meta) {
      Alert.alert("Error", "Completa los campos obligatorios");
      return;
    }

    try {
      const user = auth.currentUser;

      const kcalObjetivo = calcularKcal(Number(peso), meta);

      const dieta = await obtenerDietaPersonalizada(
        meta,
        enfermedad,
        kcalObjetivo
      );

      await updateDoc(doc(db, "usuarios", user.uid), {
        edad,
        peso,
        enfermedad,
        meta,
        kcalObjetivo,
        dieta,
      });

      navigation.replace("Home");

    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Cuéntanos sobre ti 👇</Text>

      <TextInput
        style={styles.input}
        placeholder="Edad"
        keyboardType="numeric"
        value={edad}
        onChangeText={setEdad}
      />

      <TextInput
        style={styles.input}
        placeholder="Peso (kg)"
        keyboardType="numeric"
        value={peso}
        onChangeText={setPeso}
      />

      <TextInput
        style={styles.input}
        placeholder="¿Tienes alguna enfermedad?"
        value={enfermedad}
        onChangeText={setEnfermedad}
      />

      <TextInput
        style={styles.input}
        placeholder="Meta (bajar peso / ganar músculo)"
        value={meta}
        onChangeText={setMeta}
      />

      <Button title="Guardar y continuar" onPress={guardarDatos} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 22, marginBottom: 20, fontWeight: "bold" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
  },
});