import React from "react";
import { COLORS } from "../../utils/constants";
import { useLanguage } from "../../i18n/LanguageContext";

function ColorOptions({ customColors = [] }) {
  const { t, tOption } = useLanguage();

  return (
    <>
      {COLORS.map((color) => (
        <option key={color.name} value={color.name}>
          {tOption("colors", color.name)}
        </option>
      ))}
      {customColors.length > 0 && (
        <optgroup label={t("colors.customLabel")}>
          {customColors.map((color) => (
            <option key={color.name} value={color.name}>
              {color.name}
            </option>
          ))}
        </optgroup>
      )}
    </>
  );
}

export default ColorOptions;
