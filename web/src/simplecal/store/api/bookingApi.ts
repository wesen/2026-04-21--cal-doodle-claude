import { simplecalApi } from "./base";
import type { ProposalSlot } from "../../types";
import { DEFAULT_PROPOSALS } from "../../data/fixtures";

export interface HostProfile {
  slug: string;
  name: string;
  initial: string;
  timezone: string;
}

export interface ProposalsQuery {
  hostSlug: string;
  week: string;
  query?: string;
}

export interface HoldRequest {
  hostSlug: string;
  slot: ProposalSlot;
  durationMins: number;
}

export interface HoldResponse {
  holdId: string;
  expiresAt: string;
}

export interface ConfirmRequest {
  holdId: string;
  name: string;
  email: string;
  notes?: string;
}

export interface Booking {
  id: string;
  hostSlug: string;
  startIso: string;
  endIso: string;
  name: string;
  email: string;
}

export const bookingApi = simplecalApi.injectEndpoints({
  endpoints: (build) => ({
    getHost: build.query<HostProfile, string>({
      // Placeholder — will hit GET /api/host/:slug once the Go backend is wired.
      query: (slug) => ({ url: `host/${slug}` }),
      providesTags: (_r, _e, slug) => [{ type: "Host", id: slug }],
      transformErrorResponse: () => ({
        slug: "shawn",
        name: "Shawn Chen",
        initial: "S",
        timezone: "Pacific · PDT",
      }) satisfies HostProfile as never,
    }),
    getProposals: build.query<ProposalSlot[], ProposalsQuery>({
      query: ({ hostSlug, week, query }) => ({
        url: "availability",
        params: { host: hostSlug, week, q: query },
      }),
      providesTags: (_r, _e, { hostSlug, week }) => [
        { type: "Proposals", id: `${hostSlug}:${week}` },
      ],
      transformErrorResponse: () => DEFAULT_PROPOSALS as never,
    }),
    holdSlot: build.mutation<HoldResponse, HoldRequest>({
      query: (body) => ({ url: "bookings/hold", method: "POST", body }),
      invalidatesTags: ["Proposals"],
    }),
    confirmBooking: build.mutation<Booking, ConfirmRequest>({
      query: (body) => ({ url: "bookings/confirm", method: "POST", body }),
      invalidatesTags: ["Proposals", "Bookings"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetHostQuery,
  useGetProposalsQuery,
  useHoldSlotMutation,
  useConfirmBookingMutation,
} = bookingApi;
