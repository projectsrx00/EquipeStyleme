import React, { useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import Icon from "./Icon";
import SettingsModal from "./SettingsModal";
import "./SettingsMenu.css";

function SettingsMenu() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="settings-menu-button"
        onClick={() => setIsOpen(true)}
        aria-label={t("settings.open")}
        title={t("settings.open")}
      >
        <Icon name="settings" size={19} />
      </button>
      <SettingsModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

export default SettingsMenu;
