import { COLORS } from "./constants";
import { SUPPORTED_LANGUAGES, translations } from "../i18n/translations";

export const COLOR_NAME_MAX_LENGTH = 30;

export function normalizeColorName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

function collectBuiltInColorNames() {
  const names = new Set();

  COLORS.forEach((color) => {
    names.add(normalizeColorName(color.name));
  });

  SUPPORTED_LANGUAGES.forEach((language) => {
    const dictionary = translations[language] || {};
    Object.entries(dictionary).forEach(([key, value]) => {
      if (key.startsWith("options.colors.") && typeof value === "string") {
        names.add(normalizeColorName(value));
      }
    });
  });

  return names;
}

const BUILT_IN_COLOR_NAMES = collectBuiltInColorNames();

export function isColorNameTaken(name, customColors = []) {
  const normalized = normalizeColorName(name);
  if (!normalized) {
    return false;
  }

  if (BUILT_IN_COLOR_NAMES.has(normalized)) {
    return true;
  }

  return customColors.some(
    (color) => normalizeColorName(color.name) === normalized
  );
}

export function normalizeHexColor(value) {
  const raw = String(value || "").trim().replace(/^#/, "");

  if (/^[0-9a-f]{6}$/i.test(raw)) {
    return `#${raw.toLowerCase()}`;
  }

  if (/^[0-9a-f]{3}$/i.test(raw)) {
    const expanded = raw
      .split("")
      .map((character) => character + character)
      .join("");
    return `#${expanded.toLowerCase()}`;
  }

  return "";
}

export function isValidHexColor(value) {
  return Boolean(normalizeHexColor(value));
}
