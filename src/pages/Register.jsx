import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, Redirect, useHistory } from "react-router-dom";
import { registerUser, clearAuthMessages } from "../redux/slices/authSlice";
import TopControls from "../components/common/TopControls";
import { useLanguage } from "../i18n/LanguageContext";
import loginImage from "../images/Gemini_Generated_Image_f316a0428e9834ff.jpeg";
import "./auth.css";

function Register() {
  const dispatch = useDispatch();
  const history = useHistory();
  const { t } = useLanguage();
  const { isAuthenticated, error, successMessage } = useSelector(
    (state) => state.auth
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const isNavigatingRef = useRef(false);

  const navigateWithTransition = useCallback(
    (to, direction = "back") => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;

      const pushRoute = () => {
        history.push(to);
      };

      if (typeof document !== "undefined" && document.startViewTransition) {
        const root = document.documentElement;
        root.classList.toggle("auth-vt-back", direction === "back");

        const transition = document.startViewTransition(() => {
          pushRoute();
        });

        transition.finished.finally(() => {
          root.classList.remove("auth-vt-back");
          isNavigatingRef.current = false;
        });
      } else {
        pushRoute();
        isNavigatingRef.current = false;
      }
    },
    [history]
  );

  useEffect(() => {
    dispatch(clearAuthMessages());
  }, [dispatch]);

  useEffect(() => {
    if (submitted && successMessage && !isNavigatingRef.current) {
      navigateWithTransition("/login", "back");
    }
  }, [submitted, successMessage, navigateWithTransition]);

  function handleBackToLogin(event) {
    event.preventDefault();
    navigateWithTransition("/login", "back");
  }

  function validateForm() {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "auth.errors.nameRequired";
    } else if (name.trim().length < 2) {
      newErrors.name = "auth.errors.nameShort";
    }

    if (!email.trim()) {
      newErrors.email = "auth.errors.emailRequired";
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      newErrors.email = "auth.errors.emailInvalid";
    }

    if (!password) {
      newErrors.password = "auth.errors.passwordRequired";
    } else if (password.length < 6) {
      newErrors.password = "auth.errors.passwordShort";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "auth.errors.confirmRequired";
    } else if (confirmPassword !== password) {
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
    dispatch(registerUser({ name, email, password }));
  }

  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  return (
    <div
      className="login-page auth-page--register"
      style={{ "--auth-visual-image": `url(${loginImage})` }}
    >
      <TopControls floating />

      <div className="login-visual">
        <h1 className="login-visual-title">StyleMe</h1>
        <p className="login-visual-text">{t("register.visualText")}</p>
      </div>

      <div className="login-form-side">
        <form
          className="login-card register-card"
          onSubmit={handleSubmit}
          noValidate
        >
          <h2 className="login-title">{t("register.title")}</h2>
          <p className="login-subtitle">{t("register.subtitle")}</p>

          {error && (
            <div className="auth-alert auth-alert-error">{t(error)}</div>
          )}

          <div className="form-group">
            <label htmlFor="register-name">{t("register.name")}</label>
            <input
              id="register-name"
              type="text"
              placeholder={t("register.namePlaceholder")}
              value={name}
              className={formErrors.name ? "input-error" : ""}
              onChange={(event) => setName(event.target.value)}
            />
            {formErrors.name && (
              <span className="error-text">{t(formErrors.name)}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="register-email">{t("auth.email")}</label>
            <input
              id="register-email"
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
            <label htmlFor="register-password">{t("auth.password")}</label>
            <div className="password-field">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                placeholder={t("register.passwordPlaceholder")}
                value={password}
                className={formErrors.password ? "input-error" : ""}
                onChange={(event) => setPassword(event.target.value)}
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
            {formErrors.password && (
              <span className="error-text">{t(formErrors.password)}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="register-confirm">{t("register.confirm")}</label>
            <div className="password-field">
              <input
                id="register-confirm"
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
            {t("register.submit")}
          </button>

          <p className="login-footer">
            {t("register.hasAccount")}{" "}
            <Link to="/login" onClick={handleBackToLogin}>
              {t("register.login")}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;