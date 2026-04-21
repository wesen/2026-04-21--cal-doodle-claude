import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store, useAppSelector } from "./simplecal/store";
import { BookingApp, AdminApp, AuthApp, MobileApp } from "./simplecal/apps";
import "./simplecal/styles/theme-default.css";
import "./simplecal/styles/simplecal.css";

type Screen = "booking" | "admin" | "auth" | "mobile";

function pickScreen(pathname: string): Screen {
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/login") || pathname.startsWith("/signup") || pathname.startsWith("/onboarding")) return "auth";
  if (pathname.startsWith("/mobile") || pathname.startsWith("/m")) return "mobile";
  return "booking";
}

function Root() {
  const theme = useAppSelector((s) => s.ui.theme);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const screen = pickScreen(window.location.pathname);
  return (
    <div data-widget="simplecal" data-theme={theme}>
      {screen === "booking" && <BookingApp />}
      {screen === "admin" && <AdminApp />}
      {screen === "auth" && <AuthApp />}
      {screen === "mobile" && <MobileApp />}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <Root />
    </Provider>
  </StrictMode>,
);
