import React, { useEffect, useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import {
  MAX_IMAGE_FILE_SIZE,
  isDataUrl,
  resizeImageFile,
} from "../../utils/images";
import CameraCapture from "../camera/CameraCapture";
import Icon from "./Icon";
import "./ImagePicker.css";

function ImagePicker({ value = "", onChange, label, error, onBusyChange }) {
  const { t } = useLanguage();
  const [mode, setMode] = useState(
    value && !isDataUrl(value) ? "url" : "photo"
  );
  const [fileErrorKey, setFileErrorKey] = useState("");
  const [processing, setProcessing] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
  }, [value]);

  useEffect(() => {
    if (onBusyChange) {
      onBusyChange(processing);
    }
  }, [processing, onBusyChange]);

  async function handleFileChange(event) {
    const input = event.target;
    const file = input.files && input.files[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setFileErrorKey("image.errors.fileType");
      input.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_FILE_SIZE) {
      setFileErrorKey("image.errors.tooLarge");
      input.value = "";
      return;
    }

    setFileErrorKey("");
    setProcessing(true);

    try {
      const resizedImage = await resizeImageFile(file);
      onChange(resizedImage);
    } catch (error) {
      setFileErrorKey("image.errors.read");
    } finally {
      setProcessing(false);
      input.value = "";
    }
  }

  function handleUrlChange(event) {
    setFileErrorKey("");
    onChange(event.target.value);
  }

  function handleModeChange(nextMode) {
    setMode(nextMode);
    setFileErrorKey("");
  }

  function handleCameraCapture(photo) {
    setFileErrorKey("");
    onChange(photo);
  }

  function handleRemove() {
    setFileErrorKey("");
    onChange("");
  }

  const urlValue = isDataUrl(value) ? "" : value;
  const shownError = fileErrorKey ? t(fileErrorKey) : error;

  return (
    <div className="image-picker">
      {label && <span className="image-picker-label">{label}</span>}

      <div
        className="image-picker-tabs"
        role="group"
        aria-label={t("image.tabsAria")}
      >
        <button
          type="button"
          className={
            mode === "photo"
              ? "image-picker-tab image-picker-tab-active"
              : "image-picker-tab"
          }
          onClick={() => handleModeChange("photo")}
          aria-pressed={mode === "photo"}
        >
          {t("image.uploadTab")}
        </button>
        <button
          type="button"
          className={
            mode === "url"
              ? "image-picker-tab image-picker-tab-active"
              : "image-picker-tab"
          }
          onClick={() => handleModeChange("url")}
          aria-pressed={mode === "url"}
        >
          {t("image.urlTab")}
        </button>
      </div>

      {mode === "photo" ? (
        <div className="image-picker-photo-controls">
          <input
            type="file"
            accept="image/*"
            className="image-picker-file"
            onChange={handleFileChange}
            disabled={processing}
            aria-label={t("image.uploadTab")}
          />
          <button
            type="button"
            className="btn btn-light btn-small image-picker-camera-button"
            onClick={() => setCameraOpen(true)}
            disabled={processing}
          >
            <Icon name="camera" size={16} />
            {t("image.takePhoto")}
          </button>
        </div>
      ) : (
        <input
          type="text"
          placeholder={t("image.urlPlaceholder")}
          value={urlValue}
          className={shownError ? "input-error" : ""}
          onChange={handleUrlChange}
          aria-label={t("image.urlTab")}
        />
      )}

      {processing && (
        <span className="texte-gris image-picker-processing">
          {t("image.processing")}
        </span>
      )}

      {shownError && <span className="error-text">{shownError}</span>}

      {value && (
        <div className="image-picker-preview">
          {previewFailed ? (
            <p className="error-text">{t("image.broken")}</p>
          ) : (
            <img
              src={value}
              alt={t("image.previewAlt")}
              onError={() => setPreviewFailed(true)}
            />
          )}
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={handleRemove}
          >
            {t("image.remove")}
          </button>
        </div>
      )}

      <CameraCapture
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </div>
  );
}

export default ImagePicker;
