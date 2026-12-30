import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  LANGUAGE_NAMES,
  LANGUAGE_STORAGE_KEY,
  LOCALES,
  SUPPORTED_LANGUAGES,
  getInitialLanguage,
  translate,
  translateOption,
  translatePlural,
} from "./translations";

const LanguageContext = createContext(null);

function parseDate(value) {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  return new Date(value);
}

function buildShortWeekdays(locale) {
  // 1 January 2024 was a Monday, which gives us Monday-first weekday names.
  const formatter = new Intl.DateTimeFormat(locale, { weekday: "short" });
  return Array.from({ length: 7 }, (_, index) =>
    formatter.format(new Date(2024, 0, 1 + index))
  );
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);
  const locale = LOCALES[language] || LOCALES.fr;
  const direction = language === "ar" ? "rtl" : "ltr";

  const t = useCallback(
    (key, variables) => translate(language, key, variables),
    [language]
  );

  const tp = useCallback(
    (key, count, variables) =>
      translatePlural(language, key, count, variables),
    [language]
  );

  const tOption = useCallback(
    (group, value) => translateOption(language, group, value),
    [language]
  );

  const formatDate = useCallback(
    (value, options) => {
      const date = parseDate(value);
      if (Number.isNaN(date.getTime())) {
        return "";
      }
      return new Intl.DateTimeFormat(locale, options).format(date);
    },
    [locale]
  );

  const weekdaysShort = useMemo(
    () => buildShortWeekdays(locale),
    [locale]
  );

  const changeLanguage = useCallback((nextLanguage) => {
    if (!SUPPORTED_LANGUAGES.includes(nextLanguage)) {
      return;
    }

    setLanguage(nextLanguage);

    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch (error) {
      // Persisting the language is a convenience, not a requirement.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    document.title = translate(language, "app.title");

    const descriptionTag = document.querySelector(
      'meta[name="description"]'
    );
    if (descriptionTag) {
      descriptionTag.setAttribute(
        "content",
        translate(language, "app.description")
      );
    }
  }, [language, direction]);

  const value = useMemo(
    () => ({
      language,
      locale,
      direction,
      languageName: LANGUAGE_NAMES[language],
      languages: SUPPORTED_LANGUAGES.map((code) => ({
        code,
        name: LANGUAGE_NAMES[code],
      })),
      changeLanguage,
      t,
      tp,
      tOption,
      formatDate,
      weekdaysShort,
    }),
    [
      language,
      locale,
      direction,
      changeLanguage,
      t,
      tp,
      tOption,
      formatDate,
      weekdaysShort,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside a LanguageProvider");
  }
  return context;
}

export { LanguageContext };
