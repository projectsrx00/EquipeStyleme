import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getColorHex } from "../../utils/constants";
import { useLanguage } from "../../i18n/LanguageContext";
import Icon, { CATEGORY_ICON_NAMES } from "../common/Icon";
import "./ClothingCard.css";

function ClothingCard({ clothing, onEdit, onDelete }) {
  const { t, tOption } = useLanguage();
  const customColors = useSelector((state) => state.colors.items);
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = clothing.image && !imageFailed;
  const icon = CATEGORY_ICON_NAMES[clothing.category] || "sparkles";

  return (
    <article className="clothing-card">
      <div className="clothing-card-image">
        {showImage ? (
          <img
            src={clothing.image}
            alt={clothing.name}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="clothing-card-placeholder">
            <Icon name={icon} size={58} strokeWidth={1.4} />
          </span>
        )}
        <span className="badge clothing-card-category">
          {tOption("categories", clothing.category)}
        </span>
      </div>

      <div className="clothing-card-body">
        <h3 className="clothing-card-name">{clothing.name}</h3>

        <div className="clothing-card-details">
          <span className="clothing-card-color">
            <span
              className="clothing-card-color-dot"
              style={{
                backgroundColor: getColorHex(clothing.color, customColors),
              }}
            ></span>
            {tOption("colors", clothing.color)}
          </span>
          <span className="clothing-card-season">
            {tOption("seasons", clothing.season)}
          </span>
        </div>

        {clothing.description && (
          <p className="clothing-card-description">{clothing.description}</p>
        )}
      </div>

      <div className="clothing-card-actions">
        <button
          type="button"
          className="btn btn-secondary btn-small"
          onClick={() => onEdit(clothing)}
        >
          {t("clothingCard.edit")}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-small"
          onClick={() => onDelete(clothing)}
        >
          {t("clothingCard.delete")}
        </button>
      </div>
    </article>
  );
}

export default ClothingCard;
