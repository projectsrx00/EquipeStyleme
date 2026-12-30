import React from "react";
import { fireEvent, screen, within } from "@testing-library/react";
import TopControls from "./TopControls";
import { createTestStore, renderWithProviders } from "../../test-utils";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  document.documentElement.lang = "fr";
  document.documentElement.dir = "ltr";
});

test("settings shows language, account and login options when signed out", () => {
  renderWithProviders(<TopControls />, { language: "fr" });

  fireEvent.click(
    screen.getByRole("button", { name: "Ouvrir les paramètres" })
  );

  const dialog = screen.getByRole("dialog", { name: "Paramètres" });
  expect(within(dialog).getByText("Vous n'êtes pas connecté.")).toBeInTheDocument();
  expect(
    within(dialog).getByRole("button", { name: /Se connecter/ })
  ).toBeInTheDocument();
  expect(
    within(dialog).getByRole("button", { name: /Créer un compte/ })
  ).toBeInTheDocument();

  const languageSelect = within(dialog).getByLabelText("Langue");
  expect(languageSelect.options).toHaveLength(5);

  fireEvent.change(languageSelect, { target: { value: "ar" } });

  expect(document.documentElement.dir).toBe("rtl");
  expect(document.documentElement.lang).toBe("ar");
  expect(
    within(dialog).getByText("لم تسجّل الدخول.")
  ).toBeInTheDocument();
});

test("settings shows account information and logs out", () => {
  const store = createTestStore({
    auth: {
      user: {
        id: "u1",
        name: "Lina Haddad",
        email: "lina@example.com",
      },
      isAuthenticated: true,
      error: null,
      successMessage: null,
    },
  });

  renderWithProviders(<TopControls />, { store, language: "fr" });

  fireEvent.click(
    screen.getByRole("button", { name: "Ouvrir les paramètres" })
  );

  const dialog = screen.getByRole("dialog", { name: "Paramètres" });
  expect(within(dialog).getByText("Lina Haddad")).toBeInTheDocument();
  expect(within(dialog).getByText("lina@example.com")).toBeInTheDocument();
  expect(within(dialog).getByText("Connecté")).toBeInTheDocument();

  fireEvent.click(
    within(dialog).getByRole("button", { name: /Se déconnecter/ })
  );

  expect(store.getState().auth.isAuthenticated).toBe(false);
  expect(store.getState().auth.user).toBeNull();
});
