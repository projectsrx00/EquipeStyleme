import React from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import SettingsMenu from "./SettingsMenu";
import "./TopControls.css";

function TopControls({ floating = false }) {
  return (
    <div
      className={
        floating ? "top-controls top-controls-floating" : "top-controls"
      }
    >
      <LanguageSwitcher />
      <SettingsMenu />
    </div>
  );
}

export default TopControls;
