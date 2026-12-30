import {
  SUPPORTED_LANGUAGES,
  hasTranslation,
  translate,
  translateOption,
  translatePlural,
  translations,
} from "./translations";
import {
  CATEGORIES,
  COLORS,
  OCCASIONS,
  SEASONS,
  STYLES,
} from "../utils/constants";

test("translates interface text with interpolation", () => {
  expect(translate("en", "closet.title")).toBe("My Wardrobe");
  expect(translate("es", "closet.title")).toBe("Mi armario");
  expect(translate("ar", "closet.title")).toBe("خزانة ملابسي");
  expect(translate("it", "closet.title")).toBe("Il mio guardaroba");
  expect(
    translate("fr", "header.greeting", { name: "Lina" })
  ).toBe("Bonjour, Lina");
  expect(translate("en", "header.greeting", { name: "Lina" })).toBe(
    "Hello, Lina"
  );
  expect(translate("fr", "unknown.key")).toBe("unknown.key");
});

test("translates stored option values without changing them", () => {
  expect(translateOption("fr", "categories", "Chaussures")).toBe(
    "Chaussures"
  );
  expect(translateOption("en", "categories", "Chaussures")).toBe("Shoes");
  expect(translateOption("en", "seasons", "Été")).toBe("Summer");
  expect(translateOption("en", "occasions", "Travail")).toBe("Work");
});

test("all locale dictionaries have the same keys", () => {
  const referenceKeys = Object.keys(translations.en).sort();
  SUPPORTED_LANGUAGES.forEach((language) => {
    expect(Object.keys(translations[language]).sort()).toEqual(
      referenceKeys
    );
  });
});

test("all translations keep the English interpolation placeholders", () => {
  const placeholdersOf = (value) =>
    Array.from(String(value).matchAll(/\{\{(\w+)\}\}/g), (match) => match[1])
      .sort()
      .join(",");

  Object.keys(translations.en).forEach((key) => {
    const expected = placeholdersOf(translations.en[key]);
    SUPPORTED_LANGUAGES.forEach((language) => {
      expect(translations[language][key]).toEqual(expect.any(String));
      expect(translations[language][key].trim()).not.toBe("");
      expect(placeholdersOf(translations[language][key])).toBe(expected);
    });
  });
});

test("every stored option has translations in all supported languages", () => {
  const groups = {
    categories: CATEGORIES,
    seasons: SEASONS,
    occasions: OCCASIONS,
    styles: STYLES,
    colors: COLORS.map((color) => color.name),
  };

  Object.entries(groups).forEach(([group, values]) => {
    values.forEach((value) => {
      SUPPORTED_LANGUAGES.forEach((language) => {
        expect(
          hasTranslation(language, `options.${group}.${value}`)
        ).toBe(true);
        expect(translateOption(language, group, value)).not.toBe("");
      });
    });
  });
});

test("uses the right plural form for each language", () => {
  expect(
    translatePlural("fr", "outfits.itemCount", 2, { count: 2 })
  ).toBe("2 vêtements");
  expect(
    translatePlural("en", "outfits.itemCount", 2, { count: 2 })
  ).toBe("2 items");
  expect(
    translatePlural("en", "outfits.itemCount", 1, { count: 1 })
  ).toBe("1 item");
  expect(
    translatePlural("es", "outfits.itemCount", 2, { count: 2 })
  ).toBe("2 prendas");
  expect(
    translatePlural("it", "outfits.itemCount", 2, { count: 2 })
  ).toBe("2 capi");
});
