import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ThemeName = "default" | "warm";

export interface UiState {
  theme: ThemeName;
  conflictOverlay: boolean;
}

const initialState: UiState = {
  theme: "default",
  conflictOverlay: true,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<ThemeName>) {
      state.theme = action.payload;
    },
    toggleConflictOverlay(state) {
      state.conflictOverlay = !state.conflictOverlay;
    },
  },
});

export const { setTheme, toggleConflictOverlay } = uiSlice.actions;
export default uiSlice.reducer;
