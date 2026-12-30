import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useHistory } from "react-router-dom";
import {
  deleteOutfit,
  clearOutfitsError,
} from "../redux/slices/outfitsSlice";
import SearchBar from "../components/closet/SearchBar";
import OutfitCard from "../components/outfits/OutfitCard";
import OutfitDetails from "../components/outfits/OutfitDetails";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Icon from "../components/common/Icon";
import { OCCASIONS, STYLES } from "../utils/constants";
import { useLanguage } from "../i18n/LanguageContext";
import "./MyOutfits.css";

function MyOutfits() {
  const dispatch = useDispatch();
  const history = useHistory();
  const { t, tp, tOption } = useLanguage();
  const outfits = useSelector((state) => state.outfits.items);
  const error = useSelector((state) => state.outfits.error);
  const clothes = useSelector((state) => state.clothes.items);
  const favoriteIds = useSelector((state) => state.favorites.ids);

  const [view, setView] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [occasionFilter, setOccasionFilter] = useState("");
  const [styleFilter, setStyleFilter] = useState("");
  const [outfitToDelete, setOutfitToDelete] = useState(null);
  const [viewingOutfit, setViewingOutfit] = useState(null);

  const favoriteCount = outfits.filter((item) =>
    favoriteIds.includes(item.id)
  ).length;

  const hasActiveSearch =
    searchText.trim() !== "" || occasionFilter !== "" || styleFilter !== "";

  function getSearchableClothes(outfit) {
    return outfit.clothesIds
      .map((id) => clothes.find((item) => item.id === id))
      .filter(Boolean)
      .map((item) =>
        [
          item.name,
          item.category,
          item.color,
          item.season,
          tOption("categories", item.category),
          tOption("colors", item.color),
          tOption("seasons", item.season),
        ]
          .filter(Boolean)
          .join(" ")
      )
      .join(" ");
  }

  const results = outfits
    .filter((item) => {
      const matchView = view === "all" || favoriteIds.includes(item.id);
      const text = searchText.trim().toLowerCase();
      const searchable = [
        item.name,
        item.occasion,
        item.style,
        tOption("occasions", item.occasion),
        tOption("styles", item.style),
        getSearchableClothes(item),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchText = text === "" || searchable.includes(text);
      const matchOccasion = !occasionFilter || item.occasion === occasionFilter;
      const matchStyle = !styleFilter || item.style === styleFilter;
      return matchView && matchText && matchOccasion && matchStyle;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function resetSearch() {
    setSearchText("");
    setOccasionFilter("");
    setStyleFilter("");
  }

  function openEdit(outfit) {
    history.push(`/outfit-creator?edit=${outfit.id}`);
  }

  function confirmDelete() {
    dispatch(deleteOutfit(outfitToDelete.id));
    setOutfitToDelete(null);
  }

  return (
    <div className="page myoutfits-page">
      <div className="page-header">
        <div>
          <h1>{t("myOutfits.title")}</h1>
          <p>{t("myOutfits.subtitle")}</p>
        </div>
        <Link to="/outfit-creator" className="btn btn-primary">
          {t("myOutfits.create")}
        </Link>
      </div>

      {error && (
        <div className="myoutfits-alert">
          <span>{t(error)}</span>
          <button
            type="button"
            className="myoutfits-alert-close"
            onClick={() => dispatch(clearOutfitsError())}
            aria-label={t("myOutfits.dismiss")}
          >
            ×
          </button>
        </div>
      )}

      {outfits.length === 0 ? (
        <div className="empty-state">
          <h3>{t("myOutfits.emptyTitle")}</h3>
          <p>{t("myOutfits.emptyText")}</p>
          <Link
            to="/outfit-creator"
            className="btn btn-primary myoutfits-empty-button"
          >
            {t("myOutfits.create")}
          </Link>
        </div>
      ) : (
        <>
          <div className="myoutfits-tabs">
            <button
              type="button"
              className={
                view === "all"
                  ? "myoutfits-tab myoutfits-tab-active"
                  : "myoutfits-tab"
              }
              onClick={() => setView("all")}
            >
              {t("myOutfits.allTab", { count: outfits.length })}
            </button>
            <button
              type="button"
              className={
                view === "favorites"
                  ? "myoutfits-tab myoutfits-tab-active"
                  : "myoutfits-tab"
              }
              onClick={() => setView("favorites")}
            >
              <Icon
                name="heart"
                size={15}
                filled={view === "favorites"}
              />
              {t("myOutfits.favoritesTab", { count: favoriteCount })}
            </button>
          </div>

          <div className="myoutfits-tools">
            <SearchBar
              value={searchText}
              onChange={setSearchText}
              placeholder={t("myOutfits.searchPlaceholder")}
            />
            <div className="myoutfits-filters">
              <select
                value={occasionFilter}
                onChange={(event) => setOccasionFilter(event.target.value)}
                aria-label={t("myOutfits.filterOccasion")}
              >
                <option value="">{t("myOutfits.allOccasions")}</option>
                {OCCASIONS.map((occasion) => (
                  <option key={occasion} value={occasion}>
                    {tOption("occasions", occasion)}
                  </option>
                ))}
              </select>
              <select
                value={styleFilter}
                onChange={(event) => setStyleFilter(event.target.value)}
                aria-label={t("myOutfits.filterStyle")}
              >
                <option value="">{t("myOutfits.allStyles")}</option>
                {STYLES.map((style) => (
                  <option key={style} value={style}>
                    {tOption("styles", style)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-secondary btn-small myoutfits-reset"
                onClick={resetSearch}
                disabled={!hasActiveSearch}
              >
                {t("myOutfits.reset")}
              </button>
            </div>
          </div>

          <p className="myoutfits-count">
            {tp("myOutfits.count", results.length, { count: results.length })}
          </p>

          {results.length === 0 ? (
            <div className="empty-state">
              {view === "favorites" && !hasActiveSearch ? (
                <>
                  <h3>{t("myOutfits.favoritesEmptyTitle")}</h3>
                  <p>{t("myOutfits.favoritesEmptyText")}</p>
                </>
              ) : (
                <>
                  <h3>{t("myOutfits.noResultsTitle")}</h3>
                  <p>{t("myOutfits.noResultsText")}</p>
                  {hasActiveSearch && (
                    <button
                      type="button"
                      className="btn btn-secondary myoutfits-empty-button"
                      onClick={resetSearch}
                    >
                      {t("myOutfits.clearFilters")}
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="grid">
              {results.map((item) => (
                <OutfitCard
                  key={item.id}
                  outfit={item}
                  onEdit={openEdit}
                  onDelete={setOutfitToDelete}
                  onView={setViewingOutfit}
                />
              ))}
            </div>
          )}
        </>
      )}

      <OutfitDetails
        outfit={viewingOutfit}
        onClose={() => setViewingOutfit(null)}
        onDelete={(outfit) => {
          setViewingOutfit(null);
          setOutfitToDelete(outfit);
        }}
      />

      <ConfirmDialog
        isOpen={outfitToDelete !== null}
        title={t("myOutfits.deleteTitle")}
        message={
          outfitToDelete
            ? t("myOutfits.deleteMessage", { name: outfitToDelete.name })
            : ""
        }
        confirmText={t("myOutfits.deleteConfirm")}
        onConfirm={confirmDelete}
        onCancel={() => setOutfitToDelete(null)}
      />
    </div>
  );
}

export default MyOutfits;
