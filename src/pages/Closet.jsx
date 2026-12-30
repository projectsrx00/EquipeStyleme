import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  deleteClothing,
  clearClothesError,
} from "../redux/slices/clothesSlice";
import SearchBar from "../components/closet/SearchBar";
import ClothingFilter from "../components/closet/ClothingFilter";
import ClothingCard from "../components/closet/ClothingCard";
import ClothingForm from "../components/closet/ClothingForm";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { useLanguage } from "../i18n/LanguageContext";
import "./Closet.css";

const emptyFilters = { category: "", color: "", season: "" };

function Closet() {
  const dispatch = useDispatch();
  const { t, tp, tOption } = useLanguage();
  const clothes = useSelector((state) => state.clothes.items);
  const error = useSelector((state) => state.clothes.error);

  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [showForm, setShowForm] = useState(false);
  const [clothingToEdit, setClothingToEdit] = useState(null);
  const [clothingToDelete, setClothingToDelete] = useState(null);

  const hasActiveSearch =
    searchText.trim() !== "" ||
    filters.category !== "" ||
    filters.color !== "" ||
    filters.season !== "";

  const results = clothes
    .filter((item) => {
      const text = searchText.trim().toLowerCase();
      const searchable = [
        item.name,
        item.description,
        item.category,
        item.color,
        item.season,
        tOption("categories", item.category),
        tOption("colors", item.color),
        tOption("seasons", item.season),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchText = text === "" || searchable.includes(text);
      const matchCategory =
        !filters.category || item.category === filters.category;
      const matchColor = !filters.color || item.color === filters.color;
      const matchSeason = !filters.season || item.season === filters.season;
      return matchText && matchCategory && matchColor && matchSeason;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function openAddForm() {
    setClothingToEdit(null);
    setShowForm(true);
  }

  function openEditForm(clothing) {
    setClothingToEdit(clothing);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setClothingToEdit(null);
  }

  function resetSearch() {
    setSearchText("");
    setFilters(emptyFilters);
  }

  function confirmDelete() {
    dispatch(deleteClothing(clothingToDelete.id));
    setClothingToDelete(null);
  }

  return (
    <div className="page closet-page">
      <div className="page-header">
        <div>
          <h1>{t("closet.title")}</h1>
          <p>{t("closet.subtitle")}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddForm}>
          {t("closet.add")}
        </button>
      </div>

      {error && (
        <div className="closet-alert">
          <span>{t(error)}</span>
          <button
            type="button"
            className="closet-alert-close"
            onClick={() => dispatch(clearClothesError())}
            aria-label={t("closet.dismiss")}
          >
            ×
          </button>
        </div>
      )}

      {clothes.length === 0 ? (
        <div className="empty-state">
          <h3>{t("closet.emptyTitle")}</h3>
          <p>{t("closet.emptyText")}</p>
          <button
            type="button"
            className="btn btn-primary closet-empty-button"
            onClick={openAddForm}
          >
            {t("closet.add")}
          </button>
        </div>
      ) : (
        <>
          <div className="closet-tools">
            <SearchBar
              value={searchText}
              onChange={setSearchText}
              placeholder={t("closet.searchPlaceholder")}
            />
            <ClothingFilter
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(emptyFilters)}
            />
          </div>

          <p className="closet-count">
            {tp("closet.count", results.length, {
              shown: results.length,
              total: clothes.length,
            })}
          </p>

          {results.length === 0 ? (
            <div className="empty-state">
              <h3>{t("closet.noResultsTitle")}</h3>
              <p>{t("closet.noResultsText")}</p>
              {hasActiveSearch && (
                <button
                  type="button"
                  className="btn btn-secondary closet-empty-button"
                  onClick={resetSearch}
                >
                  {t("closet.clearFilters")}
                </button>
              )}
            </div>
          ) : (
            <div className="grid">
              {results.map((item) => (
                <ClothingCard
                  key={item.id}
                  clothing={item}
                  onEdit={openEditForm}
                  onDelete={setClothingToDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={showForm}
        title={clothingToEdit ? t("closet.editModal") : t("closet.addModal")}
        onClose={closeForm}
      >
        <ClothingForm clothing={clothingToEdit} onClose={closeForm} />
      </Modal>

      <ConfirmDialog
        isOpen={clothingToDelete !== null}
        title={t("closet.deleteTitle")}
        message={
          clothingToDelete
            ? t("closet.deleteMessage", { name: clothingToDelete.name })
            : ""
        }
        confirmText={t("closet.deleteConfirm")}
        onConfirm={confirmDelete}
        onCancel={() => setClothingToDelete(null)}
      />
    </div>
  );
}

export default Closet;
