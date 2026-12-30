import fr from "./locales/fr.json";
import en from "./locales/en.json";
import es from "./locales/es.json";
import ar from "./locales/ar.json";
import it from "./locales/it.json";

export const SUPPORTED_LANGUAGES = ["fr", "en", "es", "ar", "it"];

export const DEFAULT_LANGUAGE = "fr";

export const LANGUAGE_STORAGE_KEY = "styleme_language";

export const LANGUAGE_NAMES = {
  fr: "Français",
  en: "English",
  es: "Español",
  ar: "العربية",
  it: "Italiano",
};

export const LOCALES = {
  fr: "fr-FR",
  en: "en-US",
  es: "es-ES",
  ar: "ar",
  it: "it-IT",
};

export const translations = { fr, en, es, ar, it };

function hasKey(dictionary, key) {
  return (
    dictionary && Object.prototype.hasOwnProperty.call(dictionary, key)
  );
}

function lookup(language, key) {
  const dictionary = translations[language];
  if (hasKey(dictionary, key)) {
    return dictionary[key];
  }

  // Missing translations fall back to English, then French, rather than
  // showing a raw key in the interface.
  if (language !== "en" && hasKey(translations.en, key)) {
    return translations.en[key];
  }
  if (language !== "fr" && hasKey(translations.fr, key)) {
    return translations.fr[key];
  }
  return undefined;
}

export function translate(language, key, variables) {
  const value = lookup(language, key);
  if (typeof value !== "string") {
    return value === undefined ? key : value;
  }
  if (!variables) {
    return value;
  }
  return value.replace(/\{\{(\w+)\}\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(variables, name)
      ? String(variables[name])
      : match
  );
}

export function translateOption(language, group, value) {
  if (!value) {
    return "";
  }
  const key = `options.${group}.${value}`;
  const translation = translate(language, key);
  return translation === key ? value : translation;
}

const pluralRulesCache = {};

function getPluralCategory(language, count) {
  let rules = pluralRulesCache[language];
  if (!rules && typeof Intl !== "undefined" && Intl.PluralRules) {
    rules = new Intl.PluralRules(LOCALES[language] || language);
    pluralRulesCache[language] = rules;
  }
  if (!rules) {
    return Number(count) === 1 ? "one" : "other";
  }
  return rules.select(Number(count));
}

export function translatePlural(language, key, count, variables) {
  const category = getPluralCategory(language, count);
  const candidates = [
    `${key}.${category}`,
    `${key}.other`,
    `${key}.one`,
  ];

  for (const candidate of candidates) {
    const translation = translate(language, candidate, variables);
    if (translation !== candidate) {
      return translation;
    }
  }

  return translate(language, key, variables);
}

export function hasTranslation(language, key) {
  return lookup(language, key) !== undefined;
}

export function getInitialLanguage() {
  if (typeof window === "undefined") {
    return DEFAULT_LANGUAGE;
  }

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (SUPPORTED_LANGUAGES.includes(stored)) {
      return stored;
    }
  } catch (error) {
    // LocalStorage can be unavailable in private or restricted contexts.
  }

  try {
    const browserLanguage = (
      window.navigator.language ||
      (window.navigator.languages && window.navigator.languages[0]) ||
      ""
    ).toLowerCase();
    const primaryLanguage = browserLanguage.split("-")[0];
    if (SUPPORTED_LANGUAGES.includes(primaryLanguage)) {
      return primaryLanguage;
    }
  } catch (error) {
    // Fall through to the default language.
  }

  return DEFAULT_LANGUAGE;
}
