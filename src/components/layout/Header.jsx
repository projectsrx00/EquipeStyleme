import React from "react";
import { useSelector } from "react-redux";
import { useLanguage } from "../../i18n/LanguageContext";
import TopControls from "../common/TopControls";
import Icon from "../common/Icon";
import "./Header.css";

function Header({ onMenuClick }) {
  const user = useSelector((state) => state.auth.user);
  const { t } = useLanguage();

  const userName = user ? user.name : "";
  const firstName = userName.split(" ")[0];
  const initial = userName ? userName.charAt(0).toUpperCase() : "?";
  const greetingPrefix = t("header.greeting", { name: "" }).trim();

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="header-menu-button"
          onClick={onMenuClick}
          aria-label={t("header.openMenu")}
        >
          <Icon name="menu" size={21} />
        </button>
        <p className="header-greeting">
          {greetingPrefix}{" "}
          <span className="header-greeting-name">{firstName}</span>
        </p>
      </div>

      <div className="header-right">
        <TopControls />
        <div className="header-user">
          <span className="header-avatar">{initial}</span>
          <span className="header-user-name">{userName}</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
