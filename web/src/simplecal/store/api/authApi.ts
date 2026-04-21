import { simplecalApi } from "./base";

export interface AuthSession {
  email: string;
  slug: string;
  expiresAt: string;
}

export const authApi = simplecalApi.injectEndpoints({
  endpoints: (build) => ({
    requestMagicLink: build.mutation<{ ok: boolean }, { email: string }>({
      query: (body) => ({ url: "auth/magic-link", method: "POST", body }),
    }),
    verifyMagicLink: build.mutation<AuthSession, { token: string }>({
      query: (body) => ({ url: "auth/verify", method: "POST", body }),
    }),
    me: build.query<AuthSession, void>({
      query: () => ({ url: "auth/me" }),
    }),
    logout: build.mutation<{ ok: boolean }, void>({
      query: () => ({ url: "auth/logout", method: "POST" }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useRequestMagicLinkMutation,
  useVerifyMagicLinkMutation,
  useMeQuery,
  useLogoutMutation,
} = authApi;
