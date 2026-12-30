import React from "react";
import Modal from "./Modal";
import { useLanguage } from "../../i18n/LanguageContext";
import "./ConfirmDialog.css";

function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
}) {
  const { t } = useLanguage();

  return (
    <Modal
      isOpen={isOpen}
      title={title || t("common.confirmation")}
      onClose={onCancel}
    >
      <div className="confirm-dialog">
        <p className="confirm-dialog-message">{message}</p>
        <div className="confirm-dialog-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelText || t("common.cancel")}
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            {confirmText || t("common.confirm")}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
