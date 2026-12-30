export const CATEGORIES = [
  "Hauts",
  "Bas",
  "Robes",
  "Vestes",
  "Chaussures",
  "Accessoires",
];

export const ALL_SEASONS = "Toutes saisons";

export const SEASONS = ["Printemps", "Été", "Automne", "Hiver", ALL_SEASONS];

export const COLORS = [
  { name: "Noir", hex: "#1f1f1f" },
  { name: "Blanc", hex: "#ffffff" },
  { name: "Blanc cassé", hex: "#f5f2ea" },
  { name: "Ivoire", hex: "#fffff0" },
  { name: "Crème", hex: "#f5f0e1" },
  { name: "Beige", hex: "#d8c3a5" },
  { name: "Champagne", hex: "#f7e7ce" },
  { name: "Gris", hex: "#9a9a9a" },
  { name: "Gris perle", hex: "#c9c9c4" },
  { name: "Gris anthracite", hex: "#36454f" },
  { name: "Argent", hex: "#c0c0c0" },
  { name: "Or", hex: "#d4af37" },
  { name: "Taupe", hex: "#8b8589" },
  { name: "Camel", hex: "#c19a6b" },
  { name: "Marron", hex: "#7a5236" },
  { name: "Bordeaux", hex: "#64313e" },
  { name: "Prune", hex: "#8e4585" },
  { name: "Brique", hex: "#b44a3e" },
  { name: "Terracotta", hex: "#c96a4a" },
  { name: "Rouge", hex: "#c62828" },
  { name: "Corail", hex: "#ff7f6e" },
  { name: "Rose", hex: "#f2a7b8" },
  { name: "Rose poudré", hex: "#d8a7a0" },
  { name: "Fuchsia", hex: "#d9368a" },
  { name: "Lilas", hex: "#c8a2c8" },
  { name: "Violet", hex: "#7d3c98" },
  { name: "Orange", hex: "#e67e22" },
  { name: "Pêche", hex: "#ffcba4" },
  { name: "Moutarde", hex: "#d4a017" },
  { name: "Jaune", hex: "#f0c93b" },
  { name: "Vert", hex: "#4f8a5b" },
  { name: "Vert olive", hex: "#6b7b3a" },
  { name: "Kaki", hex: "#c3b091" },
  { name: "Vert menthe", hex: "#98d8b8" },
  { name: "Émeraude", hex: "#2e8b6f" },
  { name: "Bleu pétrole", hex: "#1f5f6b" },
  { name: "Turquoise", hex: "#40c4c4" },
  { name: "Bleu ciel", hex: "#87ceeb" },
  { name: "Bleu", hex: "#3f6fb5" },
  { name: "Bleu denim", hex: "#4b6e9c" },
  { name: "Bleu roi", hex: "#4169e1" },
  { name: "Bleu marine", hex: "#1f2a44" },
  { name: "Autre", hex: "#cfcfcf" },
];

export const OCCASIONS = [
  "Quotidien",
  "Travail",
  "Soirée",
  "Sport",
  "Cérémonie",
];

export const STYLES = ["Classique", "Casual", "Chic", "Sportif", "Bohème"];

export const IMAGE_MAX_DIMENSION = 600;

export const IMAGE_QUALITY = 0.7;

export const APP_VERSION = "1.0.0";

export function getColorHex(colorName, customColors = []) {
  const found = [...COLORS, ...customColors].find(
    (color) => color.name === colorName
  );
  return found ? found.hex : "#cfcfcf";
}