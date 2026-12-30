import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, Redirect, useHistory } from "react-router-dom";
import { resetPassword, clearAuthMessages } from "../redux/slices/authSlice";
import LanguageSwitcher from "../components/common/LanguageSwitcher";
import { useLanguage } from "../i18n/LanguageContext";
import loginImage from "../images/Gemini_Generated_Image_f316a0428e9834ff.jpeg";
import "./auth.css";

function ForgotPassword() {
  const dispatch = useDispatch();
  const history = useHistory();
  const { t } = useLanguage();
  const { isAuthenticated, error, successMessage } = useSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    dispatch(clearAuthMessages());
  }, [dispatch]);

  function navigateWithTransition(to) {
    if (typeof document !== "undefined" && document.startViewTransition) {
      document.startViewTransition(() => {
        history.push(to);
      });
    } else {
      history.push(to);
    }
  }

  useEffect(() => {
    if (submitted && successMessage) {
      navigateWithTransition("/login");
    }
  }, [submitted, successMessage]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleGoToLogin(event) {
    if (
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    navigateWithTransition("/login");
  }

  function validateForm() {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "auth.errors.emailRequired";
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      newErrors.email = "auth.errors.emailInvalid";
    }

    if (!newPassword) {
      newErrors.newPassword = "auth.errors.newPasswordRequired";
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "auth.errors.passwordShort";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "auth.errors.confirmRequired";
    } else if (confirmPassword !== newPassword) {
      newErrors.confirmPassword = "auth.errors.passwordsMismatch";
    }

    return newErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validateForm();
    setFormErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSubmitted(true);
    dispatch(resetPassword({ email, newPassword }));
  }

  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  const pageStyle = {
    "--auth-visual-image": `url(${loginImage})`,
  };

  return (
    <div className="login-page auth-page--forgot" style={pageStyle}>
      <LanguageSwitcher variant="floating" />

      <div className="login-visual">
        <h1 className="login-visual-title">StyleMe</h1>
        <p className="login-visual-text">{t("forgot.visualText")}</p>
      </div>

      <div className="login-form-side">
        <form
          className="login-card forgot-card"
          onSubmit={handleSubmit}
          noValidate
        >
          <h2 className="login-title">{t("forgot.title")}</h2>
          <p className="login-subtitle">{t("forgot.subtitle")}</p>

          {error && <div className="auth-alert auth-alert-error">{t(error)}</div>}

          <div className="form-group">
            <label htmlFor="forgot-email">{t("auth.email")}</label>
            <input
              id="forgot-email"
              type="email"
              placeholder={t("auth.emailPlaceholder")}
              value={email}
              className={formErrors.email ? "input-error" : ""}
              onChange={(event) => setEmail(event.target.value)}
            />
            {formErrors.email && (
              <span className="error-text">{t(formErrors.email)}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="forgot-password">{t("forgot.newPassword")}</label>
            <div className="password-field">
              <input
                id="forgot-password"
                type={showPassword ? "text" : "password"}
                placeholder={t("register.passwordPlaceholder")}
                value={newPassword}
                className={formErrors.newPassword ? "input-error" : ""}
                onChange={(event) => setNewPassword(event.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? t("auth.hidePasswordAria")
                    : t("auth.showPasswordAria")
                }
              >
                {showPassword
                  ? t("auth.hidePassword")
                  : t("auth.showPassword")}
              </button>
            </div>
            {formErrors.newPassword && (
              <span className="error-text">{t(formErrors.newPassword)}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="forgot-confirm">{t("register.confirm")}</label>
            <div className="password-field">
              <input
                id="forgot-confirm"
                type={showPassword ? "text" : "password"}
                placeholder={t("register.confirmPlaceholder")}
                value={confirmPassword}
                className={formErrors.confirmPassword ? "input-error" : ""}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? t("auth.hidePasswordAria")
                    : t("auth.showPasswordAria")
                }
              >
                {showPassword
                  ? t("auth.hidePassword")
                  : t("auth.showPassword")}
              </button>
            </div>
            {formErrors.confirmPassword && (
              <span className="error-text">
                {t(formErrors.confirmPassword)}
              </span>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            {t("forgot.submit")}
          </button>

          <p className="login-footer">
            {t("forgot.remember")}{" "}
            <Link to="/login" onClick={handleGoToLogin}>
              {t("forgot.back")}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;