import React from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import Icon from "../common/Icon";
import "./SearchBar.css";

function SearchBar({ value, onChange, placeholder }) {
  const { t } = useLanguage();

  return (
    <div className="search-bar">
      <span className="search-bar-icon" aria-hidden="true">
        <Icon name="search" size={18} />
      </span>
      <input
        type="text"
        className="search-bar-input"
        placeholder={placeholder || t("search.placeholder")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={t("search.label")}
      />
      {value && (
        <button
          type="button"
          className="search-bar-clear"
          onClick={() => onChange("")}
          aria-label={t("search.clear")}
        >
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
