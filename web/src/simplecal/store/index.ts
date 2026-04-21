import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { simplecalApi } from "./api";
import bookingReducer from "./bookingSlice";
import authReducer from "./authSlice";
import uiReducer from "./uiSlice";

export const rootReducer = combineReducers({
  booking: bookingReducer,
  auth: authReducer,
  ui: uiReducer,
  [simplecalApi.reducerPath]: simplecalApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(simplecalApi.middleware),
    preloadedState: preloadedState as RootState | undefined,
  });
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export { simplecalApi };
export * from "./bookingSlice";
export * from "./authSlice";
export * from "./uiSlice";
