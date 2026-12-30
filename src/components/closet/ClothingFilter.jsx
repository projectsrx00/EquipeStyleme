import React from "react";
import { useSelector } from "react-redux";
import { CATEGORIES, SEASONS } from "../../utils/constants";
import { useLanguage } from "../../i18n/LanguageContext";
import ColorOptions from "../common/ColorOptions";
import "./ClothingFilter.css";

function ClothingFilter({ filters, onChange, onReset }) {
  const { t, tOption } = useLanguage();
  const customColors = useSelector((state) => state.colors.items);

  const hasActiveFilter =
    filters.category !== "" || filters.color !== "" || filters.season !== "";

  function handleChange(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  return (
    <div className="clothing-filter">
      <div className="clothing-filter-field">
        <label htmlFor="filter-category">{t("filter.category")}</label>
        <select
          id="filter-category"
          name="category"
          value={filters.category}
          onChange={handleChange}
        >
          <option value="">{t("filter.allCategories")}</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {tOption("categories", category)}
            </option>
          ))}
        </select>
      </div>

      <div className="clothing-filter-field">
        <label htmlFor="filter-color">{t("filter.color")}</label>
        <select
          id="filter-color"
          name="color"
          value={filters.color}
          onChange={handleChange}
        >
          <option value="">{t("filter.allColors")}</option>
          <ColorOptions customColors={customColors} />
        </select>
      </div>

      <div className="clothing-filter-field">
        <label htmlFor="filter-season">{t("filter.season")}</label>
        <select
          id="filter-season"
          name="season"
          value={filters.season}
          onChange={handleChange}
        >
          <option value="">{t("filter.allSeasons")}</option>
          {SEASONS.map((season) => (
            <option key={season} value={season}>
              {tOption("seasons", season)}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-small clothing-filter-reset"
        onClick={onReset}
        disabled={!hasActiveFilter}
      >
        {t("filter.reset")}
      </button>
    </div>
  );
}

export default ClothingFilter;
