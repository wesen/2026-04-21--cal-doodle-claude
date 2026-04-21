import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthState {
  email: string | null;
  slug: string | null;
  status: "anonymous" | "pending" | "authenticated";
}

const initialState: AuthState = {
  email: null,
  slug: null,
  status: "anonymous",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authPending(state, action: PayloadAction<{ email: string }>) {
      state.email = action.payload.email;
      state.status = "pending";
    },
    authSucceeded(
      state,
      action: PayloadAction<{ email: string; slug: string }>,
    ) {
      state.email = action.payload.email;
      state.slug = action.payload.slug;
      state.status = "authenticated";
    },
    signOut() {
      return initialState;
    },
  },
});

export const { authPending, authSucceeded, signOut } = authSlice.actions;
export default authSlice.reducer;
