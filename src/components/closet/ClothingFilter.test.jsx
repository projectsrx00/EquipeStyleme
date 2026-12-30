import React from "react";
import { screen, within } from "@testing-library/react";
import ClothingFilter from "./ClothingFilter";
import { createTestStore, renderWithProviders } from "../../test-utils";

test("custom colors are added to the wardrobe color filter", () => {
  const store = createTestStore({
    colors: {
      items: [{ name: "Bleu électrique", hex: "#0066ff" }],
    },
  });

  renderWithProviders(
    <ClothingFilter
      filters={{ category: "", color: "", season: "" }}
      onChange={jest.fn()}
      onReset={jest.fn()}
    />,
    { store }
  );

  const colorFilter = screen.getByRole("combobox", { name: "Couleur" });
  expect(
    within(colorFilter).getByRole("option", { name: "Bleu électrique" })
  ).toBeInTheDocument();
});
