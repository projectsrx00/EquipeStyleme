import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, Redirect, useLocation, useHistory } from "react-router-dom";
import { loginUser, clearAuthMessages } from "../redux/slices/authSlice";
import TopControls from "../components/common/TopControls";
import { useLanguage } from "../i18n/LanguageContext";
import loginImage from "../images/Gemini_Generated_Image_f316a0428e9834ff.jpeg";
import "./auth.css";

function Login() {
  const dispatch = useDispatch();
  const location = useLocation();
  const history = useHistory();
  const { t } = useLanguage();

  const { isAuthenticated, error, successMessage } = useSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const isNavigatingRef = useRef(false);

  useEffect(() => {
    return () => {
      dispatch(clearAuthMessages());
    };
  }, [dispatch]);

  function navigateWithTransition(to, direction = "forward") {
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
  }

  function handleNavigateForward(event, to) {
    event.preventDefault();
    navigateWithTransition(to, "forward");
  }

  function validateForm() {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "auth.errors.emailRequired";
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      newErrors.email = "auth.errors.emailInvalid";
    }

    if (!password) {
      newErrors.password = "auth.errors.passwordRequired";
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

    dispatch(loginUser({ email, password, remember }));
  }

  if (isAuthenticated) {
    const destination =
      location.state && location.state.from
        ? location.state.from
        : { pathname: "/dashboard" };

    return <Redirect to={destination} />;
  }

  return (
    <div
      className="login-page auth-page--login"
      style={{ "--auth-visual-image": `url(${loginImage})` }}
    >
      <TopControls floating />

      <div className="login-visual">
        <h1 className="login-visual-title">StyleMe</h1>
        <p className="login-visual-text">{t("login.visualText")}</p>
      </div>

      <div className="login-form-side">
        <form className="login-card" onSubmit={handleSubmit} noValidate>
          <h2 className="login-title">{t("login.title")}</h2>
          <p className="login-subtitle">{t("login.subtitle")}</p>

          {successMessage && (
            <div className="auth-alert auth-alert-success">
              {t(successMessage)}
            </div>
          )}

          {error && <div className="auth-alert auth-alert-error">{t(error)}</div>}

          <div className="form-group">
            <label htmlFor="login-email">{t("auth.email")}</label>
            <input
              id="login-email"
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
            <label htmlFor="login-password">{t("auth.password")}</label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder={t("login.passwordPlaceholder")}
                value={password}
                className={formErrors.password ? "input-error" : ""}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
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

          <div className="login-options">
            <label className="remember-label" htmlFor="login-remember">
              <input
                id="login-remember"
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              {t("login.remember")}
            </label>

            <Link
              to="/forgot-password"
              onClick={(e) => handleNavigateForward(e, "/forgot-password")}
            >
              {t("login.forgot")}
            </Link>
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            {t("login.submit")}
          </button>

          <p className="login-footer">
            {t("login.noAccount")}{" "}
            <Link
              to="/register"
              onClick={(e) => handleNavigateForward(e, "/register")}
            >
              {t("login.createAccount")}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;