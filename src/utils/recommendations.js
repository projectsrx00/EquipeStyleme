import { CATEGORIES, ALL_SEASONS } from "./constants";
import { translate, translateOption } from "../i18n/translations";

const WEIGHTS = {
  season: 3,
  allSeasons: 2,
  color: 4,
  occasionColor: 2,
  occasionKeyword: 2,
  occasionCategory: 2,
  styleColor: 2,
  styleKeyword: 2,
};

const OCCASION_RULES = {
  Quotidien: {
    colors: ["Bleu", "Beige", "Blanc", "Gris", "Vert", "Marron", "Rose"],
    keywords: ["jean", "t-shirt", "tee", "pull", "sweat", "baskets", "sneakers"],
    categories: ["Hauts", "Bas", "Chaussures"],
    excludedCategories: [],
  },
  Travail: {
    colors: ["Noir", "Blanc", "Beige", "Gris", "Bleu", "Bordeaux"],
    keywords: ["chemise", "blazer", "pantalon", "jupe", "tailleur", "mocassin"],
    categories: ["Hauts", "Bas", "Vestes"],
    excludedCategories: [],
  },
  "Soirée": {
    colors: ["Noir", "Bordeaux", "Rouge", "Rose"],
    keywords: ["soie", "satin", "velours", "dentelle", "talons", "escarpins"],
    categories: ["Robes", "Accessoires", "Chaussures"],
    excludedCategories: [],
  },
  Sport: {
    colors: ["Noir", "Blanc", "Gris", "Bleu"],
    keywords: ["sport", "jogging", "legging", "short", "baskets", "running"],
    categories: ["Hauts", "Bas", "Chaussures"],
    excludedCategories: ["Robes"],
  },
  "Cérémonie": {
    colors: ["Noir", "Blanc", "Beige", "Bordeaux", "Bleu", "Rose"],
    keywords: ["robe", "soie", "satin", "dentelle", "talons", "escarpins"],
    categories: ["Robes", "Vestes", "Chaussures"],
    excludedCategories: [],
  },
};

const STYLE_RULES = {
  Classique: {
    colors: ["Noir", "Blanc", "Beige", "Bleu", "Bordeaux", "Gris"],
    keywords: ["chemise", "blazer", "pantalon", "jupe", "manteau", "trench"],
  },
  Casual: {
    colors: ["Bleu", "Blanc", "Gris", "Vert", "Marron", "Beige"],
    keywords: ["jean", "t-shirt", "tee", "sweat", "pull", "baskets", "short"],
  },
  Chic: {
    colors: ["Noir", "Blanc", "Bordeaux", "Beige", "Rose", "Rouge"],
    keywords: ["soie", "satin", "talons", "escarpins", "blazer", "dentelle"],
  },
  Sportif: {
    colors: ["Noir", "Blanc", "Gris", "Bleu", "Rouge"],
    keywords: ["sport", "jogging", "legging", "baskets", "sweat", "running"],
  },
  "Bohème": {
    colors: ["Beige", "Marron", "Vert", "Jaune", "Blanc", "Rose"],
    keywords: ["lin", "crochet", "frange", "fleur", "floral", "kimono", "ample"],
  },
};

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function includesAny(text, words) {
  return words.some((word) => text.includes(word));
}

function isSeasonSelected(prefs) {
  return Boolean(prefs.season) && prefs.season !== ALL_SEASONS;
}

export function getMaxScore(prefs) {
  let total = 0;

  if (isSeasonSelected(prefs)) {
    total += WEIGHTS.season;
  }
  if (prefs.color) {
    total += WEIGHTS.color;
  }
  if (OCCASION_RULES[prefs.occasion]) {
    total +=
      WEIGHTS.occasionColor +
      WEIGHTS.occasionKeyword +
      WEIGHTS.occasionCategory;
  }
  if (STYLE_RULES[prefs.style]) {
    total += WEIGHTS.styleColor + WEIGHTS.styleKeyword;
  }

  return total;
}

export function hasCriteria(prefs) {
  return getMaxScore(prefs) > 0;
}

function evaluateClothing(clothing, prefs, maxScore, language) {
  const occasionRule = OCCASION_RULES[prefs.occasion];
  const styleRule = STYLE_RULES[prefs.style];
  const searchableText = normalizeText(
    `${clothing.name} ${clothing.description}`
  );
  const reasons = [];
  let score = 0;

  if (isSeasonSelected(prefs)) {
    if (clothing.season === prefs.season) {
      score += WEIGHTS.season;
      reasons.push(
        translate(language, "smartStylist.reason.season", {
          season: translateOption(language, "seasons", clothing.season),
        })
      );
    } else if (clothing.season === ALL_SEASONS) {
      score += WEIGHTS.allSeasons;
      reasons.push(translate(language, "smartStylist.reason.allSeasons"));
    } else {
      return null;
    }
  }

  if (occasionRule && occasionRule.excludedCategories.includes(clothing.category)) {
    return null;
  }

  if (prefs.color && clothing.color === prefs.color) {
    score += WEIGHTS.color;
    reasons.push(
      translate(language, "smartStylist.reason.preferredColor", {
        color: translateOption(language, "colors", clothing.color),
      })
    );
  }

  if (occasionRule) {
    if (occasionRule.colors.includes(clothing.color)) {
      score += WEIGHTS.occasionColor;
      reasons.push(
        translate(language, "smartStylist.reason.occasionColor", {
          occasion: translateOption(language, "occasions", prefs.occasion),
        })
      );
    }
    if (includesAny(searchableText, occasionRule.keywords)) {
      score += WEIGHTS.occasionKeyword;
      reasons.push(
        translate(language, "smartStylist.reason.occasionKeyword", {
          occasion: translateOption(language, "occasions", prefs.occasion),
        })
      );
    }
    if (occasionRule.categories.includes(clothing.category)) {
      score += WEIGHTS.occasionCategory;
      reasons.push(
        translate(language, "smartStylist.reason.occasionCategory", {
          occasion: translateOption(language, "occasions", prefs.occasion),
        })
      );
    }
  }

  if (styleRule) {
    if (styleRule.colors.includes(clothing.color)) {
      score += WEIGHTS.styleColor;
      reasons.push(
        translate(language, "smartStylist.reason.styleColor", {
          style: translateOption(language, "styles", prefs.style),
        })
      );
    }
    if (includesAny(searchableText, styleRule.keywords)) {
      score += WEIGHTS.styleKeyword;
      reasons.push(
        translate(language, "smartStylist.reason.styleKeyword", {
          style: translateOption(language, "styles", prefs.style),
        })
      );
    }
  }

  const percent =
    maxScore === 0 ? 0 : Math.min(100, Math.round((score / maxScore) * 100));

  return { clothing, score, reasons, percent };
}

export function getRecommendedClothes(clothes, prefs, language = "fr") {
  const maxScore = getMaxScore(prefs);

  return clothes
    .map((clothing) => evaluateClothing(clothing, prefs, maxScore, language))
    .filter(Boolean)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.clothing.createdAt.localeCompare(a.clothing.createdAt)
    );
}

function groupByCategory(recommendedItems) {
  const groups = {};

  CATEGORIES.forEach((category) => {
    groups[category] = [];
  });

  recommendedItems.forEach((item) => {
    if (groups[item.clothing.category]) {
      groups[item.clothing.category].push(item);
    }
  });

  return groups;
}

function getAverageScore(items) {
  const total = items.reduce((sum, item) => sum + item.score, 0);
  return total / items.length;
}

function addOptionalItem(items, list, index) {
  if (list.length > 0) {
    items.push(list[index % list.length]);
  }
}

function buildOutfitName(prefs, index, language) {
  const styleLabel = prefs.style
    ? translateOption(language, "styles", prefs.style)
    : "";
  const occasionLabel = prefs.occasion
    ? translateOption(language, "occasions", prefs.occasion)
    : "";
  const parts = ["Look", styleLabel, occasionLabel].filter(Boolean);
  return `${parts.join(" ")} #${index + 1}`;
}

export function composeOutfits(clothes, prefs, maxOutfits = 3, language = "fr") {
  const recommended = getRecommendedClothes(clothes, prefs, language);
  const groups = groupByCategory(recommended);
  const bases = [];

  groups.Robes.forEach((dress) => {
    bases.push([dress]);
  });

  groups.Hauts.slice(0, 3).forEach((top) => {
    groups.Bas.slice(0, 3).forEach((bottom) => {
      bases.push([top, bottom]);
    });
  });

  bases.sort((a, b) => getAverageScore(b) - getAverageScore(a));

  return bases.slice(0, maxOutfits).map((base, index) => {
    const items = [...base];

    addOptionalItem(items, groups.Chaussures, index);
    addOptionalItem(items, groups.Vestes, index);
    addOptionalItem(items, groups.Accessoires, index);

    const averagePercent = Math.round(
      items.reduce((sum, item) => sum + item.percent, 0) / items.length
    );

    return {
      key: items.map((item) => item.clothing.id).join("-"),
      name: buildOutfitName(prefs, index, language),
      items: items,
      clothesIds: items.map((item) => item.clothing.id),
      percent: averagePercent,
      occasion: prefs.occasion || "Quotidien",
      style: prefs.style || "Casual",
    };
  });
}