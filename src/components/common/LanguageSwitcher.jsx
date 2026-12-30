import React from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import Icon from "./Icon";
import "./LanguageSwitcher.css";

function LanguageSwitcher({ variant = "default", floating = false }) {
  const { language, languages, changeLanguage, t } = useLanguage();
  const isFloating = floating || variant === "floating";

  return (
    <div
      className={`language-switcher ${
        isFloating ? "language-switcher-floating" : ""
      }`}
    >
      <Icon name="globe" size={15} className="language-switcher-icon" />
      <select
        className="language-switcher-select"
        value={language}
        onChange={(event) => changeLanguage(event.target.value)}
        aria-label={t("language.label")}
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default LanguageSwitcher;