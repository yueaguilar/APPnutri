import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// ===============================
// CONFIGURACIÓN GENERAL
// ===============================

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ===============================
// SOLICITAR PERMISOS
// ===============================

async function solicitarPermiso() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    alert('Activa los permisos para recibir recordatorios');
    return false;
  }
  return true;
}

// ===============================
// MENSAJE INTELIGENTE MEJORADO
// ===============================

function generarMensajeInteligente(nombre, kcalRestantes) {
  const hora = new Date().getHours();

  let comida = "";
  let emoji = "";
  let fraseExtra = "";

  if (hora >= 5 && hora < 12) {
    comida = "desayuno";
    emoji = "☀️";
  } else if (hora >= 12 && hora < 18) {
    comida = "comida";
    emoji = "🍽️";
  } else {
    comida = "cena";
    emoji = "🌙";
  }

  if (kcalRestantes <= 300) {
    fraseExtra = "Elige algo ligero 🥗";
  } else if (kcalRestantes <= 600) {
    fraseExtra = "Mantén tu balance saludable 💪";
  } else {
    fraseExtra = "Aún tienes buen margen energético 🔥";
  }

  return {
    title: `Hora de tu ${comida}, ${nombre} ${emoji}`,
    body: `${fraseExtra}\nTe quedan ${kcalRestantes} kcal disponibles.`,
  };
}

// ===============================
// CREAR CATEGORÍA INTERACTIVA
// ===============================

async function configurarCategoria() {
  await Notifications.setNotificationCategoryAsync('comida', [
    {
      identifier: 'ya_comi',
      buttonTitle: '✅ Ya comí',
    },
    {
      identifier: 'recordar_despues',
      buttonTitle: '⏰ Recordar después',
    },
  ]);
}

// ===============================
// PROGRAMAR NOTIFICACIÓN DIARIA
// ===============================

export async function programarRecordatorioInteligente(nombre, kcalRestantes) {
  const permiso = await solicitarPermiso();
  if (!permiso) return;

  await configurarCategoria();

  const mensaje = generarMensajeInteligente(nombre, kcalRestantes);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: mensaje.title,
      body: mensaje.body,
      categoryIdentifier: 'comida',
      sound: true,
    },
    trigger: {
      hour: new Date().getHours(),
      minute: new Date().getMinutes() + 1, // para prueba rápida
      repeats: true,
    },
  });
}

// ===============================
// MANEJO DE RESPUESTAS
// ===============================

Notifications.addNotificationResponseReceivedListener(async (response) => {

  if (response.actionIdentifier === 'ya_comi') {
    console.log("El usuario confirmó que ya comió");

    // Aquí puedes:
    // 🔥 Guardar en Firebase
    // 🔥 Restar kcal automáticamente
    // 🔥 Actualizar estado en tu app

  }

  if (response.actionIdentifier === 'recordar_despues') {
    console.log("Recordar en 10 minutos");

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "⏰ Recordatorio pendiente",
        body: "No olvides registrar tu comida 🍎",
      },
      trigger: { seconds: 600 }, // 10 minutos
    });
  }
});