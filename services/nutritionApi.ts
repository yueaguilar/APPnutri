const API_KEY = "49cf9511401f47a8953b4d9a66627ede";

// Tipos para los parámetros
type Meta = "bajar peso" | "ganar músculo";
type Enfermedad = string; // si quieres, más adelante puedes hacer un union type para enfermedades conocidas

// Tipos de la respuesta de la API
interface Meal {
  id: number;
  title: string;
  readyInMinutes: number;
  servings: number;
  sourceUrl: string;
}

interface Nutrients {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

interface Dieta {
  meals: Meal[];
  nutrients: Nutrients;
}

export const obtenerDietaPersonalizada = async (
  meta: Meta,
  enfermedad: Enfermedad,
  kcalObjetivo: number
): Promise<Dieta | undefined> => {
  try {
    let dietType = "";

    if (meta === "bajar peso") dietType = "low-calorie";
    if (meta === "ganar músculo") dietType = "high-protein";

    if (enfermedad.toLowerCase().includes("diabetes")) {
      dietType = "low-sugar";
    }

    const response = await fetch(
      `https://api.spoonacular.com/mealplanner/generate?apiKey=${API_KEY}&timeFrame=day&targetCalories=${kcalObjetivo}&diet=${dietType}`
    );

    const data = await response.json();
    return data as Dieta;

  } catch (error) {
    console.log("Error en API:", error);
  }
};