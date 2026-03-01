import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from "@react-navigation/native-stack";

// ⚠️ Verifica que los nombres coincidan EXACTAMENTE con tus archivos
import MapScreen from "./app/Mapa";
import RegisterScreen from "./app/registro";
import QuestionsScreen from "./app/preguntas";
import HomeScreen from "./app/pantallainicio";

// 🔹 Tipado de rutas
export type RootStackParamList = {
  registro: undefined;
  preguntas: undefined;
  pantallainicio: undefined;
  Mapa: undefined;
};

// 🔹 Stack tipado correctamente
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="registro"
        screenOptions={{
          headerShown: true,
        }}
      >
        <Stack.Screen
          name="registro"
          component={RegisterScreen}
          options={{ title: "Registro" }}
        />
        <Stack.Screen
          name="preguntas"
          component={QuestionsScreen}
          options={{ title: "Preguntas" }}
        />
        <Stack.Screen
          name="pantallainicio"
          component={HomeScreen}
          options={{ title: "Inicio" }}
        />
        <Stack.Screen
          name="Mapa"
          component={MapScreen}
          options={{ title: "Mapa" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}