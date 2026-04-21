import { useEffect, type ReactNode } from "react";
import { LoginPage } from "../pages/auth";
import { useMeQuery } from "../store/api";
import { useAppDispatch } from "../store";
import { simplecalApi } from "../store/api";

interface AuthGateProps {
  children: ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(simplecalApi.util.invalidateTags(["Me"]));
  }, [dispatch]);

  const meQ = useMeQuery();

  if (meQ.isLoading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          color: "var(--color-ink-3)",
          letterSpacing: 1.5,
          textTransform: "uppercase",
        }}
      >
        Checking session…
      </div>
    );
  }

  const unauthorized =
    meQ.error && "status" in meQ.error && meQ.error.status === 401;

  if (unauthorized || !meQ.data) {
    return <LoginPage />;
  }

  return <>{children}</>;
}
