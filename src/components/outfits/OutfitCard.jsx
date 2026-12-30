import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toggleFavorite } from "../../redux/slices/favoritesSlice";
import { useLanguage } from "../../i18n/LanguageContext";
import Icon, { CATEGORY_ICON_NAMES } from "../common/Icon";
import "./OutfitCard.css";

const MAX_THUMBS = 4;

function OutfitThumb({ clothing, extraCount }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = clothing.image && !imageFailed;

  return (
    <div className="outfit-card-thumb" title={clothing.name}>
      {showImage ? (
        <img
          src={clothing.image}
          alt={clothing.name}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="outfit-card-thumb-icon">
          <Icon
            name={CATEGORY_ICON_NAMES[clothing.category] || "sparkles"}
            size={38}
            strokeWidth={1.5}
          />
        </span>
      )}
      {extraCount > 0 && (
        <span className="outfit-card-more">+{extraCount}</span>
      )}
    </div>
  );
}

function OutfitCard({ outfit, onEdit, onDelete, onView }) {
  const dispatch = useDispatch();
  const { t, tp, tOption } = useLanguage();
  const allClothes = useSelector((state) => state.clothes.items);
  const favoriteIds = useSelector((state) => state.favorites.ids);

  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
  }, [outfit.image]);

  const isFavorite = favoriteIds.includes(outfit.id);
  const showCover = outfit.image && !coverFailed;

  const outfitClothes = outfit.clothesIds
    .map((id) => allClothes.find((item) => item.id === id))
    .filter(Boolean);

  const visibleClothes = outfitClothes.slice(0, MAX_THUMBS);
  const hiddenCount = outfitClothes.length - visibleClothes.length;
  const clothesNames = outfitClothes.map((item) => item.name).join(", ");

  return (
    <article
      className={
        onView ? "outfit-card outfit-card-clickable" : "outfit-card"
      }
    >
      {onView && (
        <button
          type="button"
          className="outfit-card-open"
          onClick={() => onView(outfit)}
          aria-label={t("outfits.viewDetailsAria", { name: outfit.name })}
        />
      )}

      <div className="outfit-card-preview">
        {showCover ? (
          <div className="outfit-card-cover">
            <img
              src={outfit.image}
              alt={outfit.name}
              onError={() => setCoverFailed(true)}
            />
          </div>
        ) : visibleClothes.length === 0 ? (
          <div className="outfit-card-empty">
            <span className="outfit-card-empty-icon">
              <Icon name="sparkles" size={38} strokeWidth={1.5} />
            </span>
            <p>{t("outfits.empty")}</p>
          </div>
        ) : (
          <div
            className={`outfit-card-grid outfit-card-grid-${visibleClothes.length}`}
          >
            {visibleClothes.map((item, index) => (
              <OutfitThumb
                key={item.id}
                clothing={item}
                extraCount={index === visibleClothes.length - 1 ? hiddenCount : 0}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          className={
            isFavorite
              ? "outfit-card-favorite outfit-card-favorite-active"
              : "outfit-card-favorite"
          }
          onClick={() => dispatch(toggleFavorite(outfit.id))}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite ? t("outfits.favoriteRemove") : t("outfits.favoriteAdd")
          }
        >
          <Icon name="heart" size={19} filled={isFavorite} />
        </button>
      </div>

      <div className="outfit-card-body">
        <h3 className="outfit-card-name">{outfit.name}</h3>

        <div className="outfit-card-tags">
          <span className="badge">{tOption("occasions", outfit.occasion)}</span>
          <span className="outfit-card-style">
            {tOption("styles", outfit.style)}
          </span>
        </div>

        <p className="outfit-card-count">
          {tp("outfits.itemCount", outfitClothes.length, {
            count: outfitClothes.length,
          })}
        </p>

        {clothesNames && <p className="outfit-card-items">{clothesNames}</p>}

        {onView && (
          <span className="outfit-card-view-hint" aria-hidden="true">
            <span>{t("common.viewDetails")}</span>
            <Icon name="arrowRight" size={14} directional />
          </span>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="outfit-card-actions">
          {onEdit && (
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => onEdit(outfit)}
            >
              {t("outfits.edit")}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn btn-primary btn-small"
              onClick={() => onDelete(outfit)}
            >
              {t("outfits.delete")}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default OutfitCard;
