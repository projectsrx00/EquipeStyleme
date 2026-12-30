import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { addOutfit } from "../redux/slices/outfitsSlice";
import {
  composeOutfits,
  getRecommendedClothes,
  hasCriteria,
} from "../utils/recommendations";
import {
  OCCASIONS,
  SEASONS,
  ALL_SEASONS,
  STYLES,
  getColorHex,
} from "../utils/constants";
import { useLanguage } from "../i18n/LanguageContext";
import OutfitDetails from "../components/outfits/OutfitDetails";
import Icon, { CATEGORY_ICON_NAMES } from "../components/common/Icon";
import ColorOptions from "../components/common/ColorOptions";
import "./SmartStylist.css";

const emptyPreferences = { occasion: "", season: "", style: "", color: "" };

const MAX_RECOMMENDED_CLOTHES = 8;

const seasonChoices = SEASONS.filter((season) => season !== ALL_SEASONS);

function StylistThumb({ clothing }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = clothing.image && !imageFailed;

  return (
    <div className="stylist-thumb" title={clothing.name}>
      {showImage ? (
        <img
          src={clothing.image}
          alt={clothing.name}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="stylist-thumb-placeholder">
          <Icon
            name={CATEGORY_ICON_NAMES[clothing.category] || "sparkles"}
            size={34}
            strokeWidth={1.5}
          />
        </span>
      )}
    </div>
  );
}

function SmartStylist() {
  const dispatch = useDispatch();
  const { language, t, tOption, tp } = useLanguage();
  const clothes = useSelector((state) => state.clothes.items);
  const customColors = useSelector((state) => state.colors.items);

  const [preferences, setPreferences] = useState(emptyPreferences);
  const [savedKeys, setSavedKeys] = useState([]);
  const [viewingSuggestion, setViewingSuggestion] = useState(null);

  const criteriaChosen = hasCriteria(preferences);
  const recommendedClothes = criteriaChosen
    ? getRecommendedClothes(clothes, preferences, language)
    : [];
  const suggestedOutfits = criteriaChosen
    ? composeOutfits(clothes, preferences, 3, language)
    : [];
  const shownClothes = recommendedClothes.slice(0, MAX_RECOMMENDED_CLOTHES);

  function handleChange(event) {
    setPreferences({ ...preferences, [event.target.name]: event.target.value });
  }

  function handleReset() {
    setPreferences(emptyPreferences);
  }

  function handleSaveOutfit(suggestion) {
    dispatch(
      addOutfit({
        name: suggestion.name,
        clothesIds: suggestion.clothesIds,
        occasion: suggestion.occasion,
        style: suggestion.style,
      })
    );
    setSavedKeys([...savedKeys, suggestion.key]);
  }

  return (
    <div className="page stylist-page">
      <div className="page-header">
        <div>
          <h1>{t("smartStylist.title")}</h1>
          <p>{t("smartStylist.subtitle")}</p>
        </div>
      </div>

      {clothes.length === 0 ? (
        <div className="empty-state">
          <h3>{t("smartStylist.emptyTitle")}</h3>
          <p>{t("smartStylist.emptyText")}</p>
          <Link to="/closet" className="btn btn-primary stylist-empty-button">
            {t("smartStylist.emptyCta")}
          </Link>
        </div>
      ) : (
        <>
          <section className="card stylist-preferences">
            <h2>{t("smartStylist.preferencesTitle")}</h2>
            <p className="texte-gris stylist-preferences-hint">
              {t("smartStylist.preferencesHint")}
            </p>

            <div className="stylist-fields">
              <div className="form-group">
                <label htmlFor="stylist-occasion">
                  {t("smartStylist.occasion")}
                </label>
                <select
                  id="stylist-occasion"
                  name="occasion"
                  value={preferences.occasion}
                  onChange={handleChange}
                >
                  <option value="">{t("smartStylist.any")}</option>
                  {OCCASIONS.map((occasion) => (
                    <option key={occasion} value={occasion}>
                      {tOption("occasions", occasion)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="stylist-season">
                  {t("smartStylist.season")}
                </label>
                <select
                  id="stylist-season"
                  name="season"
                  value={preferences.season}
                  onChange={handleChange}
                >
                  <option value="">{t("smartStylist.any")}</option>
                  {seasonChoices.map((season) => (
                    <option key={season} value={season}>
                      {tOption("seasons", season)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="stylist-style">{t("smartStylist.style")}</label>
                <select
                  id="stylist-style"
                  name="style"
                  value={preferences.style}
                  onChange={handleChange}
                >
                  <option value="">{t("smartStylist.any")}</option>
                  {STYLES.map((style) => (
                    <option key={style} value={style}>
                      {tOption("styles", style)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="stylist-color">{t("smartStylist.color")}</label>
                <select
                  id="stylist-color"
                  name="color"
                  value={preferences.color}
                  onChange={handleChange}
                >
                  <option value="">{t("smartStylist.any")}</option>
                  <ColorOptions customColors={customColors} />
                </select>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={handleReset}
              disabled={!criteriaChosen && preferences.season === ""}
            >
              {t("smartStylist.reset")}
            </button>
          </section>

          {!criteriaChosen ? (
            <div className="empty-state stylist-waiting">
              <h3>{t("smartStylist.waitingTitle")}</h3>
              <p>{t("smartStylist.waitingText")}</p>
            </div>
          ) : (
            <>
              <section className="stylist-section">
                <h2>{t("smartStylist.outfitsTitle")}</h2>

                {suggestedOutfits.length === 0 ? (
                  <div className="empty-state">
                    <h3>{t("smartStylist.noOutfitsTitle")}</h3>
                    <p>{t("smartStylist.noOutfitsText")}</p>
                    <Link
                      to="/closet"
                      className="btn btn-secondary stylist-empty-button"
                    >
                      {t("smartStylist.addClothes")}
                    </Link>
                  </div>
                ) : (
                  <div className="stylist-outfits">
                    {suggestedOutfits.map((suggestion) => {
                      const isSaved = savedKeys.includes(suggestion.key);

                      return (
                        <article
                          key={suggestion.key}
                          className="card stylist-outfit"
                        >
                          <div className="stylist-outfit-header">
                            <h3>{suggestion.name}</h3>
                            <span className="badge">
                              {t("smartStylist.compatible", {
                                percent: suggestion.percent,
                              })}
                            </span>
                          </div>

                          <div className="stylist-outfit-items">
                            {suggestion.items.map((item) => (
                              <div
                                key={item.clothing.id}
                                className="stylist-outfit-item"
                              >
                                <StylistThumb clothing={item.clothing} />
                                <span className="stylist-outfit-item-name">
                                  {item.clothing.name}
                                </span>
                                <span className="stylist-outfit-item-category">
                                  {tOption(
                                    "categories",
                                    item.clothing.category
                                  )}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="stylist-outfit-actions">
                            <button
                              type="button"
                              className="btn btn-secondary btn-block"
                              onClick={() =>
                                setViewingSuggestion(suggestion)
                              }
                            >
                              {t("smartStylist.detailsCta")}
                            </button>
                            {isSaved ? (
                              <Link
                                to="/my-outfits"
                                className="btn btn-light btn-block"
                              >
                                <Icon name="check" size={16} />
                                {t("smartStylist.savedCta")}
                              </Link>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-primary btn-block"
                                onClick={() => handleSaveOutfit(suggestion)}
                              >
                                {t("smartStylist.saveCta")}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="stylist-section">
                <h2>{t("smartStylist.recommendedClothes")}</h2>

                {recommendedClothes.length === 0 ? (
                  <div className="empty-state">
                    <h3>{t("smartStylist.noClothesTitle")}</h3>
                    <p>{t("smartStylist.noClothesText")}</p>
                  </div>
                ) : (
                  <>
                    <p className="stylist-count">
                      {tp("smartStylist.clothesCount", recommendedClothes.length, {
                        count: recommendedClothes.length,
                      })}
                      {recommendedClothes.length > MAX_RECOMMENDED_CLOTHES
                        ? t("smartStylist.bestSuffix", {
                            max: MAX_RECOMMENDED_CLOTHES,
                          })
                        : ""}
                    </p>

                    <div className="grid">
                      {shownClothes.map((item) => (
                        <article
                          key={item.clothing.id}
                          className="stylist-card"
                        >
                          <div className="stylist-card-image">
                            <StylistThumb clothing={item.clothing} />
                            <span className="badge stylist-card-percent">
                              {item.percent} %
                            </span>
                          </div>

                          <div className="stylist-card-body">
                            <h3 className="stylist-card-name">
                              {item.clothing.name}
                            </h3>
                            <span className="stylist-card-meta">
                              <span
                                className="stylist-card-dot"
                                style={{
                                  backgroundColor: getColorHex(
                                    item.clothing.color,
                                    customColors
                                  ),
                                }}
                              ></span>
                              {tOption(
                                "categories",
                                item.clothing.category
                              )}{" "}
                              · {tOption("colors", item.clothing.color)}
                            </span>

                            <ul className="stylist-card-reasons">
                              {item.reasons.slice(0, 3).map((reason) => (
                                <li key={reason}>
                                  <Icon
                                    name="check"
                                    size={14}
                                    className="stylist-reason-icon"
                                  />
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </section>
            </>
          )}
        </>
      )}

      <OutfitDetails
        outfit={viewingSuggestion}
        onClose={() => setViewingSuggestion(null)}
      />
    </div>
  );
}

export default SmartStylist;
