import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { addOutfit, updateOutfit } from "../../redux/slices/outfitsSlice";
import { OCCASIONS, STYLES } from "../../utils/constants";
import { isDataUrl, isHttpUrl } from "../../utils/images";
import { useLanguage } from "../../i18n/LanguageContext";
import ImagePicker from "../common/ImagePicker";
import "./OutfitForm.css";

function OutfitForm({ outfit, selectedIds, onSaved, onCancel }) {
  const dispatch = useDispatch();
  const { t, tOption, tp } = useLanguage();
  const isEditing = Boolean(outfit);

  const [values, setValues] = useState({
    name: outfit ? outfit.name : "",
    occasion: outfit ? outfit.occasion : "",
    style: outfit ? outfit.style : "",
  });
  const [image, setImage] = useState(
    outfit && outfit.image ? outfit.image : ""
  );
  const [imageProcessing, setImageProcessing] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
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
      newErrors.name = "outfitForm.errors.nameRequired";
    } else if (values.name.trim().length < 2) {
      newErrors.name = "outfitForm.errors.nameShort";
    }

    if (!values.occasion) {
      newErrors.occasion = "outfitForm.errors.occasionRequired";
    }

    if (!values.style) {
      newErrors.style = "outfitForm.errors.styleRequired";
    }

    if (selectedIds.length === 0) {
      newErrors.clothes = "outfitForm.errors.clothesRequired";
    }

    if (image.trim() && !isDataUrl(image) && !isHttpUrl(image)) {
      newErrors.image = "outfitForm.errors.imageUrl";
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

    const outfitData = {
      name: values.name,
      occasion: values.occasion,
      style: values.style,
      clothesIds: selectedIds,
      image: isDataUrl(image) ? image : image.trim(),
    };

    if (isEditing) {
      dispatch(updateOutfit({ id: outfit.id, ...outfitData }));
    } else {
      dispatch(addOutfit(outfitData));
    }

    onSaved();
  }

  const showClothesError =
    formErrors.clothes && selectedIds.length === 0;

  return (
    <form className="outfit-form" onSubmit={handleSubmit} noValidate>
      <div className="outfit-form-count">
        <span className="outfit-form-count-number">{selectedIds.length}</span>
        <span>
          {tp("outfitForm.count", selectedIds.length, {
            count: selectedIds.length,
          })}
        </span>
      </div>
      {showClothesError && (
        <span className="error-text outfit-form-clothes-error">
          {t(formErrors.clothes)}
        </span>
      )}

      <div className="form-group">
        <label htmlFor="outfit-name">{t("outfitForm.name")}</label>
        <input
          id="outfit-name"
          name="name"
          type="text"
          placeholder={t("outfitForm.namePlaceholder")}
          maxLength={50}
          value={values.name}
          className={formErrors.name ? "input-error" : ""}
          onChange={handleChange}
        />
        {formErrors.name && (
          <span className="error-text">{t(formErrors.name)}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="outfit-occasion">{t("outfitForm.occasion")}</label>
        <select
          id="outfit-occasion"
          name="occasion"
          value={values.occasion}
          className={formErrors.occasion ? "input-error" : ""}
          onChange={handleChange}
        >
          <option value="">{t("common.choose")}</option>
          {OCCASIONS.map((occasion) => (
            <option key={occasion} value={occasion}>
              {tOption("occasions", occasion)}
            </option>
          ))}
        </select>
        {formErrors.occasion && (
          <span className="error-text">{t(formErrors.occasion)}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="outfit-style">{t("outfitForm.style")}</label>
        <select
          id="outfit-style"
          name="style"
          value={values.style}
          className={formErrors.style ? "input-error" : ""}
          onChange={handleChange}
        >
          <option value="">{t("common.choose")}</option>
          {STYLES.map((style) => (
            <option key={style} value={style}>
              {tOption("styles", style)}
            </option>
          ))}
        </select>
        {formErrors.style && (
          <span className="error-text">{t(formErrors.style)}</span>
        )}
      </div>

      <div className="form-group">
        <ImagePicker
          value={image}
          onChange={handleImageChange}
          label={t("outfitForm.imageLabel")}
          error={formErrors.image ? t(formErrors.image) : ""}
          onBusyChange={setImageProcessing}
        />
      </div>

      <div className="outfit-form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          {t("outfitForm.cancel")}
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={imageProcessing}
        >
          {isEditing ? t("outfitForm.saveEdit") : t("outfitForm.save")}
        </button>
      </div>
    </form>
  );
}

export default OutfitForm;
