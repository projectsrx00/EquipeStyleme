import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { CATEGORIES, getColorHex } from "../utils/constants";
import OutfitDetails from "../components/outfits/OutfitDetails";
import Icon, { CATEGORY_ICON_NAMES } from "../components/common/Icon";
import { useLanguage } from "../i18n/LanguageContext";
import "./Dashboard.css";

function getTodayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function RecentThumb({ clothing }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = clothing.image && !imageFailed;

  return (
    <div className="dashboard-recent-thumb">
      {showImage ? (
        <img
          src={clothing.image}
          alt={clothing.name}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="dashboard-recent-placeholder">
          <Icon
            name={CATEGORY_ICON_NAMES[clothing.category] || "sparkles"}
            size={30}
            strokeWidth={1.5}
          />
        </span>
      )}
    </div>
  );
}

function Dashboard() {
  const { t, tOption, formatDate } = useLanguage();
  const clothes = useSelector((state) => state.clothes.items);
  const outfits = useSelector((state) => state.outfits.items);
  const favoriteIds = useSelector((state) => state.favorites.ids);
  const collections = useSelector((state) => state.collections.items);
  const planning = useSelector((state) => state.calendar.items);
  const customColors = useSelector((state) => state.colors.items);

  const [viewingOutfit, setViewingOutfit] = useState(null);

  const stats = [
    {
      label: t("dashboard.stats.clothes"),
      value: clothes.length,
      icon: "hanger",
      path: "/closet",
    },
    {
      label: t("dashboard.stats.outfits"),
      value: outfits.length,
      icon: "layers",
      path: "/my-outfits",
    },
    {
      label: t("dashboard.stats.favorites"),
      value: favoriteIds.length,
      icon: "heart",
      path: "/my-outfits",
    },
    {
      label: t("dashboard.stats.collections"),
      value: collections.length,
      icon: "folder",
      path: "/collections",
    },
  ];

  const recentClothes = [...clothes]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  const categoryStats = CATEGORIES.map((category) => ({
    name: category,
    count: clothes.filter((item) => item.category === category).length,
  }));
  const maxCount = Math.max(1, ...categoryStats.map((item) => item.count));

  const today = getTodayString();
  const upcoming = planning
    .filter((item) => item.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item) => ({
      ...item,
      outfit: outfits.find((outfit) => outfit.id === item.outfitId),
    }))
    .filter((item) => item.outfit)
    .slice(0, 4);

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <div>
          <h1>{t("dashboard.title")}</h1>
          <p>{t("dashboard.subtitle")}</p>
        </div>
        <Link to="/outfit-creator" className="btn btn-primary">
          {t("dashboard.create")}
        </Link>
      </div>

      <div className="dashboard-stats">
        {stats.map((stat) => (
          <Link key={stat.path + stat.label} to={stat.path} className="dashboard-stat">
            <span className="dashboard-stat-icon">
              <Icon name={stat.icon} size={24} />
            </span>
            <span className="dashboard-stat-value">{stat.value}</span>
            <span className="dashboard-stat-label">{stat.label}</span>
          </Link>
        ))}
      </div>

      {clothes.length === 0 ? (
        <div className="empty-state">
          <h3>{t("dashboard.welcomeTitle")}</h3>
          <p>{t("dashboard.welcomeText")}</p>
          <Link to="/closet" className="btn btn-primary dashboard-empty-button">
            {t("dashboard.add")}
          </Link>
        </div>
      ) : (
        <div className="dashboard-columns">
          <section className="card dashboard-section">
            <div className="dashboard-section-header">
              <h2>{t("dashboard.recent")}</h2>
              <Link to="/closet">{t("dashboard.viewAll")}</Link>
            </div>
            <ul className="dashboard-recent-list">
              {recentClothes.map((item) => (
                <li key={item.id} className="dashboard-recent-item">
                  <RecentThumb clothing={item} />
                  <div className="dashboard-recent-info">
                    <span className="dashboard-recent-name">{item.name}</span>
                    <span className="dashboard-recent-meta">
                      <span
                        className="dashboard-color-dot"
                        style={{
                          backgroundColor: getColorHex(
                            item.color,
                            customColors
                          ),
                        }}
                      ></span>
                      {tOption("categories", item.category)} ·{" "}
                      {tOption("seasons", item.season)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card dashboard-section">
            <div className="dashboard-section-header">
              <h2>{t("dashboard.byCategory")}</h2>
            </div>
            <ul className="dashboard-category-list">
              {categoryStats.map((item) => (
                <li key={item.name} className="dashboard-category-item">
                  <div className="dashboard-category-label">
                    <span>{tOption("categories", item.name)}</span>
                    <span className="dashboard-category-count">
                      {item.count}
                    </span>
                  </div>
                  <div className="dashboard-category-track">
                    <div
                      className="dashboard-category-bar"
                      style={{ width: `${(item.count / maxCount) * 100}%` }}
                    ></div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card dashboard-section dashboard-section-wide">
            <div className="dashboard-section-header">
              <h2>{t("dashboard.upcoming")}</h2>
              <Link to="/calendar">{t("dashboard.calendar")}</Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="texte-gris">{t("dashboard.upcomingEmpty")}</p>
            ) : (
              <ul className="dashboard-upcoming-list">
                {upcoming.map((item) => (
                  <li key={item.id} className="dashboard-upcoming-item">
                    <span className="dashboard-upcoming-date">
                      {formatDate(item.date, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </span>
                    <button
                      type="button"
                      className="dashboard-upcoming-outfit dashboard-outfit-button"
                      onClick={() => setViewingOutfit(item.outfit)}
                    >
                      {item.outfit.name}
                    </button>
                    <span className="badge">
                      {tOption("occasions", item.outfit.occasion)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      <OutfitDetails
        outfit={viewingOutfit}
        onClose={() => setViewingOutfit(null)}
      />
    </div>
  );
}

export default Dashboard;
