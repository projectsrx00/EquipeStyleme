import { createSlice } from "@reduxjs/toolkit";
import {
  STORAGE_KEYS,
  loadArrayFromStorage,
  saveToStorage,
} from "../../utils/storage";
import {
  COLOR_NAME_MAX_LENGTH,
  isColorNameTaken,
  normalizeHexColor,
} from "../../utils/colors";

function loadCustomColors() {
  const saved = loadArrayFromStorage(STORAGE_KEYS.customColors);
  const colors = [];

  saved.forEach((item) => {
    if (!item || typeof item !== "object") {
      return;
    }

    const name = typeof item.name === "string" ? item.name.trim() : "";
    const hex = normalizeHexColor(item.hex);

    if (
      !name ||
      name.length > COLOR_NAME_MAX_LENGTH ||
      !hex ||
      isColorNameTaken(name, colors)
    ) {
      return;
    }

    colors.push({ name, hex });
  });

  return colors;
}

const initialState = {
  items: loadCustomColors(),
};

function persistColors(state) {
  saveToStorage(STORAGE_KEYS.customColors, state.items);
}

const colorsSlice = createSlice({
  name: "colors",
  initialState,
  reducers: {
    addCustomColor(state, action) {
      const name =
        typeof action.payload.name === "string"
          ? action.payload.name.trim()
          : "";
      const hex = normalizeHexColor(action.payload.hex);

      if (
        !name ||
        name.length > COLOR_NAME_MAX_LENGTH ||
        !hex ||
        isColorNameTaken(name, state.items)
      ) {
        return;
      }

      state.items.push({ name, hex });
      persistColors(state);
    },
  },
});

export const { addCustomColor } = colorsSlice.actions;

export default colorsSlice.reducer;
