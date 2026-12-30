import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useHistory, useLocation } from "react-router-dom";
import SearchBar from "../components/closet/SearchBar";
import OutfitForm from "../components/outfits/OutfitForm";
import { CATEGORIES, getColorHex } from "../utils/constants";
import { useLanguage } from "../i18n/LanguageContext";
import Icon, { CATEGORY_ICON_NAMES } from "../components/common/Icon";
import "./OutfitCreator.css";

function ClothingOption({ clothing, selected, onToggle }) {
  const { tOption } = useLanguage();
  const customColors = useSelector((state) => state.colors.items);
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = clothing.image && !imageFailed;

  return (
    <button
      type="button"
      className={
        selected
          ? "creator-option creator-option-selected"
          : "creator-option"
      }
      onClick={() => onToggle(clothing.id)}
      aria-pressed={selected}
    >
      <div className="creator-option-image">
        {showImage ? (
          <img
            src={clothing.image}
            alt={clothing.name}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="creator-option-icon">
            <Icon
              name={CATEGORY_ICON_NAMES[clothing.category] || "sparkles"}
              size={42}
              strokeWidth={1.5}
            />
          </span>
        )}
        {selected && (
          <span className="creator-option-check">
            <Icon name="check" size={15} strokeWidth={2.2} />
          </span>
        )}
      </div>
      <span className="creator-option-name">{clothing.name}</span>
      <span className="creator-option-meta">
        <span
          className="creator-option-dot"
          style={{
            backgroundColor: getColorHex(clothing.color, customColors),
          }}
        ></span>
        {tOption("categories", clothing.category)}
      </span>
    </button>
  );
}

function OutfitBuilder({ outfit }) {
  const history = useHistory();
  const { t, tOption } = useLanguage();
  const clothes = useSelector((state) => state.clothes.items);
  const isEditing = Boolean(outfit);

  const [selectedIds, setSelectedIds] = useState(() =>
    outfit
      ? outfit.clothesIds.filter((id) => clothes.some((item) => item.id === id))
      : []
  );
  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("");

  function toggleClothing(clothingId) {
    if (selectedIds.includes(clothingId)) {
      setSelectedIds(selectedIds.filter((id) => id !== clothingId));
    } else {
      setSelectedIds([...selectedIds, clothingId]);
    }
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  function goToMyOutfits() {
    history.push("/my-outfits");
  }

  const visibleClothes = clothes
    .filter((item) => {
      const text = searchText.trim().toLowerCase();
      const searchable = [
        item.name,
        item.color,
        item.category,
        tOption("colors", item.color),
        tOption("categories", item.category),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchText = text === "" || searchable.includes(text);
      const matchCategory = !activeCategory || item.category === activeCategory;
      return matchText && matchCategory;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="page creator-page">
      <div className="page-header">
        <div>
          <h1>
            {isEditing
              ? t("outfitCreator.titleEdit")
              : t("outfitCreator.titleNew")}
          </h1>
          <p>
            {isEditing
              ? t("outfitCreator.subtitleEdit")
              : t("outfitCreator.subtitleNew")}
          </p>
        </div>
      </div>

      {clothes.length === 0 ? (
        <div className="empty-state">
          <h3>{t("outfitCreator.emptyTitle")}</h3>
          <p>{t("outfitCreator.emptyText")}</p>
          <Link to="/closet" className="btn btn-primary creator-empty-button">
            {t("outfitCreator.emptyCta")}
          </Link>
        </div>
      ) : (
        <div className="creator-layout">
          <section className="creator-selection">
            <div className="creator-selection-header">
              <h2>{t("outfitCreator.chooseClothes")}</h2>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  onClick={clearSelection}
                >
                  {t("outfitCreator.clearSelection")}
                </button>
              )}
            </div>

            <SearchBar
              value={searchText}
              onChange={setSearchText}
              placeholder={t("outfitCreator.searchPlaceholder")}
            />

            <div className="creator-chips">
              <button
                type="button"
                className={
                  activeCategory === ""
                    ? "creator-chip creator-chip-active"
                    : "creator-chip"
                }
                onClick={() => setActiveCategory("")}
              >
                {t("outfitCreator.all")}
              </button>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={
                    activeCategory === category
                      ? "creator-chip creator-chip-active"
                      : "creator-chip"
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {tOption("categories", category)}
                </button>
              ))}
            </div>

            {visibleClothes.length === 0 ? (
              <div className="empty-state">
                <h3>{t("outfitCreator.noResultsTitle")}</h3>
                <p>{t("outfitCreator.noResultsText")}</p>
              </div>
            ) : (
              <div className="creator-options">
                {visibleClothes.map((item) => (
                  <ClothingOption
                    key={item.id}
                    clothing={item}
                    selected={selectedIds.includes(item.id)}
                    onToggle={toggleClothing}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="card creator-side">
            <h2>{t("outfitCreator.detailsTitle")}</h2>
            <OutfitForm
              outfit={outfit}
              selectedIds={selectedIds}
              onSaved={goToMyOutfits}
              onCancel={goToMyOutfits}
            />
          </aside>
        </div>
      )}
    </div>
  );
}

function OutfitCreator() {
  const location = useLocation();
  const { t } = useLanguage();
  const outfits = useSelector((state) => state.outfits.items);

  const editId = new URLSearchParams(location.search).get("edit");
  const outfit = editId ? outfits.find((item) => item.id === editId) : null;

  if (editId && !outfit) {
    return (
      <div className="page creator-page">
        <div className="empty-state">
          <h3>{t("outfitCreator.notFoundTitle")}</h3>
          <p>{t("outfitCreator.notFoundText")}</p>
          <Link to="/my-outfits" className="btn btn-primary creator-empty-button">
            {t("outfitCreator.back")}
          </Link>
        </div>
      </div>
    );
  }

  return <OutfitBuilder key={editId || "new"} outfit={outfit} />;
}

export default OutfitCreator;
