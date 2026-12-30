import React from "react";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";
import Icon from "../common/Icon";
import "./Sidebar.css";

const menuItems = [
  { path: "/dashboard", labelKey: "nav.dashboard", icon: "home" },
  { path: "/closet", labelKey: "nav.closet", icon: "hanger" },
  { path: "/outfit-creator", labelKey: "nav.creator", icon: "plusCircle" },
  { path: "/my-outfits", labelKey: "nav.outfits", icon: "layers" },
  { path: "/smart-stylist", labelKey: "nav.stylist", icon: "wand" },
  { path: "/calendar", labelKey: "nav.calendar", icon: "calendar" },
  { path: "/collections", labelKey: "nav.collections", icon: "folder" },
  { path: "/about", labelKey: "nav.about", icon: "info" },
];

function Sidebar({ isOpen, onClose }) {
  const { t } = useLanguage();

  return (
    <>
      <div
        className={isOpen ? "sidebar-backdrop sidebar-backdrop-visible" : "sidebar-backdrop"}
        onClick={onClose}
      ></div>

      <aside className={isOpen ? "sidebar sidebar-open" : "sidebar"}>
        <div className="sidebar-brand">
          <span className="sidebar-brand-name">StyleMe</span>
          <span className="sidebar-brand-tagline">{t("sidebar.tagline")}</span>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className="sidebar-link"
                  activeClassName="sidebar-link-active"
                  onClick={onClose}
                >
                  <span className="sidebar-link-icon">
                    <Icon name={item.icon} size={20} />
                  </span>
                  <span>{t(item.labelKey)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
