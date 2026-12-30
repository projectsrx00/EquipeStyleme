import React from "react";
import { fireEvent, screen, within } from "@testing-library/react";
import ClothingForm from "./ClothingForm";
import { createTestStore, renderWithProviders } from "../../test-utils";

function openColorCreator() {
  fireEvent.click(
    screen.getByRole("button", { name: "Ajouter une couleur" })
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

test("offers the expanded palette including silver and purple", () => {
  renderWithProviders(
    <ClothingForm clothing={null} onClose={jest.fn()} />
  );

  const colorSelect = screen.getByRole("combobox", { name: "Couleur" });
  expect(
    within(colorSelect).getByRole("option", { name: "Argent" })
  ).toBeInTheDocument();
  expect(
    within(colorSelect).getByRole("option", { name: "Violet" })
  ).toBeInTheDocument();
  expect(
    within(colorSelect).getByRole("option", { name: "Bleu marine" })
  ).toBeInTheDocument();
});

test("adds a custom color, persists it, and uses it on a new item", () => {
  const store = createTestStore();
  const onClose = jest.fn();

  renderWithProviders(
    <ClothingForm clothing={null} onClose={onClose} />,
    { store }
  );

  openColorCreator();

  fireEvent.change(screen.getByLabelText("Nom de la couleur"), {
    target: { value: "Bleu électrique" },
  });
  fireEvent.change(screen.getByLabelText("Code hexadécimal"), {
    target: { value: "#0066FF" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: "Ajouter la couleur" })
  );

  expect(store.getState().colors.items).toEqual([
    { name: "Bleu électrique", hex: "#0066ff" },
  ]);
  expect(
    JSON.parse(window.localStorage.getItem("styleme_custom_colors"))
  ).toEqual([{ name: "Bleu électrique", hex: "#0066ff" }]);
  expect(screen.queryByText("Nouvelle couleur")).not.toBeInTheDocument();

  const colorSelect = screen.getByRole("combobox", { name: "Couleur" });
  expect(colorSelect).toHaveValue("Bleu électrique");
  expect(
    within(colorSelect).getByRole("option", { name: "Bleu électrique" })
  ).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Nom du vêtement"), {
    target: { value: "Robe d'été" },
  });
  fireEvent.change(screen.getByLabelText("Catégorie"), {
    target: { value: "Robes" },
  });
  fireEvent.change(screen.getByLabelText("Saison"), {
    target: { value: "Été" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: "Ajouter à ma garde-robe" })
  );

  expect(onClose).toHaveBeenCalled();
  expect(store.getState().clothes.items[0]).toMatchObject({
    name: "Robe d'été",
    category: "Robes",
    season: "Été",
    color: "Bleu électrique",
  });
});

test("rejects a custom color that duplicates a built-in color name", () => {
  const store = createTestStore();

  renderWithProviders(
    <ClothingForm clothing={null} onClose={jest.fn()} />
  );

  openColorCreator();
  fireEvent.change(screen.getByLabelText("Nom de la couleur"), {
    target: { value: "Silver" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: "Ajouter la couleur" })
  );

  expect(screen.getByText("Cette couleur existe déjà.")).toBeInTheDocument();
  expect(store.getState().colors.items).toHaveLength(0);
  expect(screen.getByRole("combobox", { name: "Couleur" })).toHaveValue("");
});
