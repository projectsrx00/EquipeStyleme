import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import Icon from "../components/common/Icon";
import "./About.css";

const goals = [
  { icon: "folder", key: "organize" },
  { icon: "sparkles", key: "compose" },
  { icon: "wand", key: "inspire" },
];

const features = [
  { icon: "hanger", key: "closet", path: "/closet" },
  { icon: "plusCircle", key: "creator", path: "/outfit-creator" },
  { icon: "heart", key: "outfits", path: "/my-outfits" },
  { icon: "wand", key: "stylist", path: "/smart-stylist" },
  { icon: "calendar", key: "calendar", path: "/calendar" },
  { icon: "folder", key: "collections", path: "/collections" },
];

const steps = [
  { key: "wardrobe" },
  { key: "outfits" },
  { key: "stylist" },
  { key: "plan" },
];

const technologies = [
  "React 18",
  "Redux Toolkit",
  "React Router v5",
  "JavaScript",
  "LocalStorage",
  "CSS",
];

function About() {
  const { t } = useLanguage();

  return (
    <div className="page about-page">
      <section className="about-hero">
        <p className="about-hero-label">{t("about.label")}</p>
        <h1 className="about-hero-title">StyleMe</h1>
        <p className="about-hero-text">{t("about.heroText")}</p>
        <Link to="/closet" className="btn btn-light about-hero-button">
          {t("about.discover")}
        </Link>
      </section>

      <section className="about-section">
        <h2>{t("about.goalsTitle")}</h2>
        <div className="about-goals">
          {goals.map((goal) => (
            <article key={goal.key} className="card about-goal">
              <span className="about-icon">
                <Icon name={goal.icon} size={25} />
              </span>
              <h3>{t(`about.goals.${goal.key}.title`)}</h3>
              <p>{t(`about.goals.${goal.key}.text`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section">
        <h2>{t("about.featuresTitle")}</h2>
        <div className="about-features">
          {features.map((feature) => (
            <Link
              key={feature.key}
              to={feature.path}
              className="about-feature"
            >
              <span className="about-icon">
                <Icon name={feature.icon} size={25} />
              </span>
              <h3>{t(`about.features.${feature.key}.title`)}</h3>
              <p>{t(`about.features.${feature.key}.text`)}</p>
              <span className="about-feature-link">
                <span>{t("about.open")}</span>
                <Icon name="arrowRight" size={15} directional />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="about-section">
        <h2>{t("about.stepsTitle")}</h2>
        <ol className="about-steps">
          {steps.map((step, index) => (
            <li key={step.key} className="about-step">
              <span className="about-step-number">{index + 1}</span>
              <div>
                <h3>{t(`about.steps.${step.key}.title`)}</h3>
                <p>{t(`about.steps.${step.key}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card about-tech">
        <h2>{t("about.techTitle")}</h2>
        <p>{t("about.techText")}</p>
        <div className="about-tech-tags">
          {technologies.map((technology) => (
            <span key={technology} className="badge">
              {technology}
            </span>
          ))}
        </div>
        <p className="about-tech-note">{t("about.techNote")}</p>
      </section>
    </div>
  );
}

export default About;
