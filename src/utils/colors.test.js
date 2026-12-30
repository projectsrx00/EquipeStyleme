import { configureStore } from "@reduxjs/toolkit";
import colorsReducer, {
  addCustomColor,
} from "../redux/slices/colorsSlice";
import {
  isColorNameTaken,
  normalizeColorName,
  normalizeHexColor,
} from "./colors";
import { getColorHex } from "./constants";

test("normalizes custom hex codes", () => {
  expect(normalizeHexColor("#AABBCC")).toBe("#aabbcc");
  expect(normalizeHexColor("abc")).toBe("#aabbcc");
  expect(normalizeHexColor(" #12abEF ")).toBe("#12abef");
  expect(normalizeHexColor("not-a-color")).toBe("");
  expect(normalizeHexColor("")).toBe("");
});

test("normalizes names for duplicate detection", () => {
  expect(normalizeColorName("  Rose   poudré ")).toBe("rosepoudre");
  expect(normalizeColorName("Bleu-ciel")).toBe("bleuciel");
  expect(normalizeColorName("!!!")).toBe("");
});

test("prevents duplicate built-in and custom colors", () => {
  expect(isColorNameTaken("Silver")).toBe(true);
  expect(isColorNameTaken("violet")).toBe(true);
  expect(isColorNameTaken("  Rose poudré ")).toBe(true);

  const customColors = [
    { name: "Bleu électrique", hex: "#0066ff" },
  ];

  expect(isColorNameTaken("bleu electrique", customColors)).toBe(true);
  expect(isColorNameTaken("New Shade", customColors)).toBe(false);
  expect(isColorNameTaken("Été", [])).toBe(false);
});

test("resolves custom color hex values", () => {
  const customColors = [{ name: "Bleu électrique", hex: "#0066ff" }];

  expect(getColorHex("Bleu électrique", customColors)).toBe("#0066ff");
  expect(getColorHex("Argent")).toBe("#c0c0c0");
  expect(getColorHex("Unknown colour")).toBe("#cfcfcf");
});

test("the colors store adds unique custom colors only", () => {
  window.localStorage.clear();
  const store = configureStore({
    reducer: { colors: colorsReducer },
    preloadedState: { colors: { items: [] } },
  });

  store.dispatch(
    addCustomColor({ name: "Bleu électrique", hex: "#0066FF" })
  );
  store.dispatch(
    addCustomColor({ name: "Silver", hex: "#c0c0c0" })
  );
  store.dispatch(
    addCustomColor({ name: "bleu electrique", hex: "#123456" })
  );

  expect(store.getState().colors.items).toEqual([
    { name: "Bleu électrique", hex: "#0066ff" },
  ]);
});
