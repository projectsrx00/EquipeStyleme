import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addClothing, updateClothing } from "../../redux/slices/clothesSlice";
import { addCustomColor } from "../../redux/slices/colorsSlice";
import { CATEGORIES, SEASONS, getColorHex } from "../../utils/constants";
import {
  COLOR_NAME_MAX_LENGTH,
  isColorNameTaken,
  normalizeColorName,
  normalizeHexColor,
} from "../../utils/colors";
import { isDataUrl, isHttpUrl } from "../../utils/images";
import { useLanguage } from "../../i18n/LanguageContext";
import ImagePicker from "../common/ImagePicker";
import ColorOptions from "../common/ColorOptions";
import Icon from "../common/Icon";
import "./ClothingForm.css";

const DEFAULT_NEW_COLOR_HEX = "#8e44ad";

function ClothingForm({ clothing, onClose }) {
  const dispatch = useDispatch();
  const { t, tOption } = useLanguage();
  const customColors = useSelector((state) => state.colors.items);
  const isEditing = Boolean(clothing);

  const [values, setValues] = useState({
    name: clothing ? clothing.name : "",
    category: clothing ? clothing.category : "",
    color: clothing ? clothing.color : "",
    season: clothing ? clothing.season : "",
    description: clothing ? clothing.description : "",
  });
  const [image, setImage] = useState(
    clothing && clothing.image ? clothing.image : ""
  );
  const [imageProcessing, setImageProcessing] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [showColorCreator, setShowColorCreator] = useState(false);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState(DEFAULT_NEW_COLOR_HEX);
  const [newColorHexText, setNewColorHexText] = useState(
    DEFAULT_NEW_COLOR_HEX
  );
  const [colorErrorKey, setColorErrorKey] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));

    if (formErrors[name]) {
      setFormErrors((previous) => ({ ...previous, [name]: "" }));
    }
  }

  function openColorCreator() {
    if (showColorCreator) {
      closeColorCreator();
      return;
    }

    const currentHex = values.color
      ? getColorHex(values.color, customColors)
      : "";
    const startingHex = currentHex || DEFAULT_NEW_COLOR_HEX;

    setNewColorName("");
    setNewColorHex(startingHex);
    setNewColorHexText(startingHex);
    setColorErrorKey("");
    setShowColorCreator(true);
  }

  function closeColorCreator() {
    setShowColorCreator(false);
    setNewColorName("");
    setColorErrorKey("");
  }

  function handleNewColorNameChange(event) {
    setNewColorName(event.target.value);
    if (colorErrorKey) {
      setColorErrorKey("");
    }
  }

  function handleNewColorHexTextChange(event) {
    const value = event.target.value;
    setNewColorHexText(value);

    const normalized = normalizeHexColor(value);
    if (normalized) {
      setNewColorHex(normalized);
    }
    if (colorErrorKey) {
      setColorErrorKey("");
    }
  }

  function handleNewColorPickerChange(event) {
    const value = event.target.value;
    setNewColorHex(value);
    setNewColorHexText(value);
    if (colorErrorKey) {
      setColorErrorKey("");
    }
  }

  function handleNewColorHexBlur() {
    const normalized = normalizeHexColor(newColorHexText);
    if (normalized) {
      setNewColorHexText(normalized);
    }
  }

  function handleAddColor() {
    const cleanName = newColorName.trim();
    const normalizedHex = normalizeHexColor(newColorHexText);

    if (!cleanName || !normalizeColorName(cleanName)) {
      setColorErrorKey("clothingForm.errors.colorNameRequired");
      return;
    }

    if (cleanName.length > COLOR_NAME_MAX_LENGTH) {
      setColorErrorKey("clothingForm.errors.colorNameTooLong");
      return;
    }

    if (!normalizedHex) {
      setColorErrorKey("clothingForm.errors.colorHexInvalid");
      return;
    }

    if (isColorNameTaken(cleanName, customColors)) {
      setColorErrorKey("clothingForm.errors.colorExists");
      return;
    }

    dispatch(addCustomColor({ name: cleanName, hex: normalizedHex }));
    setValues((previous) => ({ ...previous, color: cleanName }));
    setFormErrors((previous) => ({ ...previous, color: "" }));
    closeColorCreator();
  }

  function handleNewColorKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddColor();
    }
  }

  function handleImageChange(nextImage) {
    setImage(nextImage);
    if (formErrors.image) {
      setFormErrors((previous) => ({ ...previous, image: "" }));
    }
  }

  function validateForm() {
    const newErrors = {};

    if (!values.name.trim()) {
      newErrors.name = "clothingForm.errors.nameRequired";
    } else if (values.name.trim().length < 2) {
      newErrors.name = "clothingForm.errors.nameShort";
    }

    if (!values.category) {
      newErrors.category = "clothingForm.errors.categoryRequired";
    }

    if (!values.color) {
      newErrors.color = "clothingForm.errors.colorRequired";
    }

    if (!values.season) {
      newErrors.season = "clothingForm.errors.seasonRequired";
    }

    if (
      image.trim() &&
      !isDataUrl(image) &&
      !isHttpUrl(image)
    ) {
      newErrors.image = "clothingForm.errors.imageUrl";
    }

    return newErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (imageProcessing) {
      return;
    }

    const newErrors = validateForm();
    setFormErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const clothingData = {
      ...values,
      image: isDataUrl(image) ? image : image.trim(),
    };

    if (isEditing) {
      dispatch(updateClothing({ id: clothing.id, ...clothingData }));
    } else {
      dispatch(addClothing(clothingData));
    }

    onClose();
  }

  return (
    <form className="clothing-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="clothing-name">{t("clothingForm.name")}</label>
        <input
          id="clothing-name"
          name="name"
          type="text"
          placeholder={t("clothingForm.namePlaceholder")}
          value={values.name}
          className={formErrors.name ? "input-error" : ""}
          onChange={handleChange}
        />
        {formErrors.name && (
          <span className="error-text">{t(formErrors.name)}</span>
        )}
      </div>

      <div className="clothing-form-row">
        <div className="form-group">
          <label htmlFor="clothing-category">{t("clothingForm.category")}</label>
          <select
            id="clothing-category"
            name="category"
            value={values.category}
            className={formErrors.category ? "input-error" : ""}
            onChange={handleChange}
          >
            <option value="">{t("common.choose")}</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {tOption("categories", category)}
              </option>
            ))}
          </select>
          {formErrors.category && (
            <span className="error-text">{t(formErrors.category)}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="clothing-season">{t("clothingForm.season")}</label>
          <select
            id="clothing-season"
            name="season"
            value={values.season}
            className={formErrors.season ? "input-error" : ""}
            onChange={handleChange}
          >
            <option value="">{t("common.choose")}</option>
            {SEASONS.map((season) => (
              <option key={season} value={season}>
                {tOption("seasons", season)}
              </option>
            ))}
          </select>
          {formErrors.season && (
            <span className="error-text">{t(formErrors.season)}</span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="clothing-color">{t("clothingForm.color")}</label>
        <div className="clothing-form-color">
          <span
            className="clothing-form-color-dot"
            style={{
              backgroundColor: values.color
                ? getColorHex(values.color, customColors)
                : "transparent",
            }}
          ></span>
          <select
            id="clothing-color"
            name="color"
            value={values.color}
            className={formErrors.color ? "input-error" : ""}
            onChange={handleChange}
          >
            <option value="">{t("common.choose")}</option>
            <ColorOptions customColors={customColors} />
          </select>
          <button
            type="button"
            className="btn btn-secondary btn-small color-add-button"
            onClick={openColorCreator}
            aria-expanded={showColorCreator}
            aria-controls="clothing-color-creator"
          >
            <Icon name="plus" size={15} />
            {t("clothingForm.addColor")}
          </button>
        </div>
        {formErrors.color && (
          <span className="error-text">{t(formErrors.color)}</span>
        )}

        {showColorCreator && (
          <div className="color-creator" id="clothing-color-creator">
            <p className="color-creator-title">{t("clothingForm.newColor")}</p>
            <div className="color-creator-fields">
              <div className="color-creator-field">
                <label htmlFor="new-color-name">
                  {t("clothingForm.colorName")}
                </label>
                <input
                  id="new-color-name"
                  type="text"
                  value={newColorName}
                  maxLength={COLOR_NAME_MAX_LENGTH}
                  placeholder={t("clothingForm.colorNamePlaceholder")}
                  onChange={handleNewColorNameChange}
                  onKeyDown={handleNewColorKeyDown}
                />
              </div>

              <div className="color-creator-field">
                <label htmlFor="new-color-hex">
                  {t("clothingForm.colorHex")}
                </label>
                <div className="color-creator-hex">
                  <input
                    id="new-color-picker"
                    type="color"
                    className="color-creator-picker"
                    value={newColorHex}
                    onChange={handleNewColorPickerChange}
                    aria-label={t("clothingForm.colorPicker")}
                  />
                  <input
                    id="new-color-hex"
                    type="text"
                    value={newColorHexText}
                    maxLength={7}
                    placeholder={t("clothingForm.colorHexPlaceholder")}
                    onChange={handleNewColorHexTextChange}
                    onBlur={handleNewColorHexBlur}
                    onKeyDown={handleNewColorKeyDown}
                  />
                </div>
              </div>
            </div>

            {colorErrorKey && (
              <span className="error-text">{t(colorErrorKey)}</span>
            )}

            <div className="color-creator-actions">
              <button
                type="button"
                className="btn btn-secondary btn-small"
                onClick={closeColorCreator}
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-small"
                onClick={handleAddColor}
              >
                {t("clothingForm.addColorSubmit")}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="form-group">
        <ImagePicker
          value={image}
          onChange={handleImageChange}
          label={t("clothingForm.imageLabel")}
          error={formErrors.image ? t(formErrors.image) : ""}
          onBusyChange={setImageProcessing}
        />
      </div>

      <div className="form-group">
        <label htmlFor="clothing-description">
          {t("clothingForm.description")}
        </label>
        <textarea
          id="clothing-description"
          name="description"
          placeholder={t("clothingForm.descriptionPlaceholder")}
          maxLength={200}
          value={values.description}
          onChange={handleChange}
        ></textarea>
      </div>

      <div className="clothing-form-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          {t("clothingForm.cancel")}
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={imageProcessing}
        >
          {isEditing ? t("clothingForm.save") : t("clothingForm.add")}
        </button>
      </div>
    </form>
  );
}

export default ClothingForm;
