import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { toggleFavorite } from "../../redux/slices/favoritesSlice";
import { getColorHex } from "../../utils/constants";
import { useLanguage } from "../../i18n/LanguageContext";
import Modal from "../common/Modal";
import Icon, { CATEGORY_ICON_NAMES } from "../common/Icon";
import "./OutfitDetails.css";

const MAX_COLLAGE_ITEMS = 4;

function DetailThumb({ clothing }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = clothing.image && !imageFailed;

  return showImage ? (
    <img
      src={clothing.image}
      alt={clothing.name}
      onError={() => setImageFailed(true)}
    />
  ) : (
    <span className="outfit-details-item-icon">
      <Icon
        name={CATEGORY_ICON_NAMES[clothing.category] || "sparkles"}
        size={34}
        strokeWidth={1.5}
      />
    </span>
  );
}

function OutfitDetails({ outfit, onClose, onDelete }) {
  const dispatch = useDispatch();
  const history = useHistory();
  const { t, tp, tOption, formatDate } = useLanguage();
  const allClothes = useSelector((state) => state.clothes.items);
  const favoriteIds = useSelector((state) => state.favorites.ids);
  const customColors = useSelector((state) => state.colors.items);

  const [coverFailed, setCoverFailed] = useState(false);
  const outfitId = outfit ? outfit.id : null;
  const outfitImage = outfit ? outfit.image : "";

  useEffect(() => {
    setCoverFailed(false);
  }, [outfitId, outfitImage]);

  if (!outfit) {
    return null;
  }

  const isFavorite = favoriteIds.includes(outfit.id);
  const isPersisted = Boolean(outfit.id);
  const showCover = outfit.image && !coverFailed;

  const outfitClothes = outfit.clothesIds
    .map((id) => allClothes.find((item) => item.id === id))
    .filter(Boolean);

  const missingCount = outfit.clothesIds.length - outfitClothes.length;
  const collageClothes = outfitClothes.slice(0, MAX_COLLAGE_ITEMS);
  const createdDate = outfit.createdAt
    ? formatDate(outfit.createdAt, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  function handleEdit() {
    onClose();
    history.push(`/outfit-creator?edit=${outfit.id}`);
  }

  function handleDelete() {
    if (onDelete) {
      onDelete(outfit);
    }
  }

  return (
    <Modal
      isOpen
      size="wide"
      title={t("outfitDetails.title")}
      onClose={onClose}
    >
      <div className="outfit-details">
        <div className="outfit-details-hero">
          {showCover ? (
            <img
              src={outfit.image}
              alt={t("outfitDetails.coverAlt", { name: outfit.name })}
              onError={() => setCoverFailed(true)}
            />
          ) : collageClothes.length > 0 ? (
            <div
              className={`outfit-details-collage outfit-details-collage-${collageClothes.length}`}
            >
              {collageClothes.map((item) => (
                <div key={item.id} className="outfit-details-collage-item">
                  <DetailThumb clothing={item} />
                </div>
              ))}
            </div>
          ) : (
            <div className="outfit-details-placeholder">
              <Icon name="sparkles" size={40} strokeWidth={1.5} />
              <p>{t("outfits.empty")}</p>
            </div>
          )}
        </div>

        <div className="outfit-details-heading">
          <div className="outfit-details-heading-text">
            <h3>{outfit.name}</h3>
            <div className="outfit-details-tags">
              <span className="badge">
                {tOption("occasions", outfit.occasion)}
              </span>
              <span className="outfit-details-style">
                {tOption("styles", outfit.style)}
              </span>
            </div>
            <p className="outfit-details-count">
              {tp("outfits.itemCount", outfitClothes.length, {
                count: outfitClothes.length,
              })}
            </p>
          </div>

          {isPersisted && (
            <button
              type="button"
              className={
                isFavorite
                  ? "outfit-details-favorite outfit-details-favorite-active"
                  : "outfit-details-favorite"
              }
              onClick={() => dispatch(toggleFavorite(outfit.id))}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? t("outfits.favoriteRemove")
                  : t("outfits.favoriteAdd")
              }
            >
              <Icon name="heart" size={17} filled={isFavorite} />
              {t("outfitDetails.favorite")}
            </button>
          )}
        </div>

        <dl className="outfit-details-facts">
          <div>
            <dt>{t("outfitDetails.occasion")}</dt>
            <dd>{tOption("occasions", outfit.occasion)}</dd>
          </div>
          <div>
            <dt>{t("outfitDetails.style")}</dt>
            <dd>{tOption("styles", outfit.style)}</dd>
          </div>
          <div>
            <dt>{t("outfitDetails.pieces")}</dt>
            <dd>
              {tp("outfits.itemCount", outfitClothes.length, {
                count: outfitClothes.length,
              })}
            </dd>
          </div>
          {outfit.createdAt && (
            <div>
              <dt>{t("outfitDetails.createdLabel")}</dt>
              <dd>{createdDate || t("outfitDetails.noDate")}</dd>
            </div>
          )}
        </dl>

        <section className="outfit-details-pieces">
          <h4>{t("outfitDetails.piecesTitle")}</h4>

          {outfitClothes.length === 0 ? (
            <p className="texte-gris">{t("outfitDetails.noPieces")}</p>
          ) : (
            <ul className="outfit-details-items">
              {outfitClothes.map((item) => (
                <li key={item.id} className="outfit-details-item">
                  <div className="outfit-details-item-thumb">
                    <DetailThumb clothing={item} />
                  </div>
                  <div className="outfit-details-item-info">
                    <h5>{item.name}</h5>
                    <div className="outfit-details-item-meta">
                      <span className="badge">
                        {tOption("categories", item.category)}
                      </span>
                      <span className="outfit-details-item-color">
                        <span
                          className="outfit-details-color-dot"
                          style={{
                            backgroundColor: getColorHex(
                              item.color,
                              customColors
                            ),
                          }}
                        ></span>
                        {tOption("colors", item.color)}
                      </span>
                      <span>{tOption("seasons", item.season)}</span>
                    </div>
                    {item.description && (
                      <p className="outfit-details-item-description">
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {missingCount > 0 && (
            <p className="texte-gris">{t("outfitDetails.missingPieces")}</p>
          )}
        </section>

        {isPersisted && (
          <div className="outfit-details-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleEdit}
            >
              {t("outfitDetails.edit")}
            </button>
            {onDelete && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDelete}
              >
                {t("outfitDetails.delete")}
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

export default OutfitDetails;
