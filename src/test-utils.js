import React from "react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";
import authReducer from "./redux/slices/authSlice";
import clothesReducer from "./redux/slices/clothesSlice";
import outfitsReducer from "./redux/slices/outfitsSlice";
import favoritesReducer from "./redux/slices/favoritesSlice";
import collectionsReducer from "./redux/slices/collectionsSlice";
import calendarReducer from "./redux/slices/calendarSlice";
import colorsReducer from "./redux/slices/colorsSlice";
import { LanguageProvider } from "./i18n/LanguageContext";
import { LANGUAGE_STORAGE_KEY } from "./i18n/translations";

export const emptyState = {
  auth: {
    user: null,
    isAuthenticated: false,
    error: null,
    successMessage: null,
  },
  clothes: { items: [], error: null },
  outfits: { items: [], error: null },
  favorites: { ids: [] },
  collections: { items: [] },
  calendar: { items: [] },
  colors: { items: [] },
};

export function createTestStore(overrides = {}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      clothes: clothesReducer,
      outfits: outfitsReducer,
      favorites: favoritesReducer,
      collections: collectionsReducer,
      calendar: calendarReducer,
      colors: colorsReducer,
    },
    preloadedState: {
      ...emptyState,
      ...overrides,
    },
  });
}

export function renderWithProviders(
  ui,
  { store = createTestStore(), language = "fr", route = "/" } = {}
) {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);

  return {
    store,
    ...render(
      <Provider store={store}>
        <LanguageProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </LanguageProvider>
      </Provider>
    ),
  };
}
