import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { logoutUser } from "../../redux/slices/authSlice";
import { APP_VERSION } from "../../utils/constants";
import { useLanguage } from "../../i18n/LanguageContext";
import Modal from "./Modal";
import Icon from "./Icon";
import "./SettingsMenu.css";

function SettingsModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const history = useHistory();
  const { t, language, languages, changeLanguage } = useLanguage();
  const user = useSelector((state) => state.auth.user);

  const initial = user && user.name ? user.name.charAt(0).toUpperCase() : "?";

  function goTo(path) {
    onClose();
    history.push(path);
  }

  function handleLogout() {
    onClose();
    dispatch(logoutUser());
    history.push("/login");
  }

  return (
    <Modal isOpen={isOpen} title={t("settings.title")} onClose={onClose}>
      <div className="settings-panel">
        <section className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon">
              <Icon name="globe" size={17} />
            </span>
            <h3>{t("settings.languageTitle")}</h3>
          </div>

          <label className="settings-field-label" htmlFor="settings-language">
            {t("language.label")}
          </label>
          <select
            id="settings-language"
            className="settings-select"
            value={language}
            onChange={(event) => changeLanguage(event.target.value)}
          >
            {languages.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
          <p className="settings-hint">{t("settings.languageHint")}</p>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon">
              <Icon name="user" size={17} />
            </span>
            <h3>{t("settings.accountTitle")}</h3>
          </div>

          {user ? (
            <>
              <div className="settings-account">
                <span className="settings-avatar">{initial}</span>
                <div className="settings-account-info">
                  <p className="settings-account-name">{user.name}</p>
                  <p className="settings-account-email">{user.email}</p>
                  <span className="settings-badge">
                    {t("settings.signedIn")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-block settings-action"
                onClick={handleLogout}
              >
                <Icon name="logout" size={17} directional />
                {t("settings.logout")}
              </button>
            </>
          ) : (
            <>
              <p className="settings-empty">{t("settings.loginRequired")}</p>
              <p className="settings-hint">{t("settings.loginHint")}</p>
              <div className="settings-account-actions">
                <button
                  type="button"
                  className="btn btn-primary settings-action"
                  onClick={() => goTo("/login")}
                >
                  <Icon name="login" size={17} directional />
                  {t("settings.login")}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary settings-action"
                  onClick={() => goTo("/register")}
                >
                  {t("settings.register")}
                </button>
              </div>
            </>
          )}
        </section>

        <section className="settings-section settings-project-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon">
              <Icon name="info" size={17} />
            </span>
            <h3>{t("settings.projectTitle")}</h3>
          </div>

          <dl className="settings-facts">
            <div>
              <dt>{t("settings.version")}</dt>
              <dd>StyleMe {APP_VERSION}</dd>
            </div>
            <div>
              <dt>{t("settings.storage")}</dt>
              <dd>{t("settings.storageValue")}</dd>
            </div>
          </dl>
          <p className="settings-hint">{t("settings.dataNote")}</p>

          <button
            type="button"
            className="settings-about-link"
            onClick={() => goTo("/about")}
          >
            <Icon name="info" size={16} />
            <span>{t("settings.aboutLink")}</span>
            <Icon name="arrowRight" size={16} directional />
          </button>
        </section>
      </div>
    </Modal>
  );
}

export default SettingsModal;
