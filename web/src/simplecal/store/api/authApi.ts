import { simplecalApi } from "./base";

export interface MeResponse {
  hostId: number;
}

export const authApi = simplecalApi.injectEndpoints({
  endpoints: (build) => ({
    requestMagicLink: build.mutation<{ ok: boolean }, { email: string }>({
      query: (body) => ({ url: "auth/magic-link", method: "POST", body }),
    }),
    me: build.query<MeResponse, void>({
      query: () => ({ url: "auth/me" }),
      providesTags: ["Me"],
    }),
    logout: build.mutation<{ ok: boolean }, void>({
      query: () => ({ url: "auth/logout", method: "POST" }),
      invalidatesTags: ["Me", "Dashboard"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useRequestMagicLinkMutation,
  useMeQuery,
  useLogoutMutation,
} = authApi;
