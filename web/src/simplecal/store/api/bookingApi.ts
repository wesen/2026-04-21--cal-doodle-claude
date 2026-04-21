import { simplecalApi } from "./base";
import type { ProposalSlot } from "../../types";

export interface HostProfile {
  slug: string;
  name: string;
  initial: string;
  timezone: string;
  blurb?: string;
  email?: string;
}

export interface EventType {
  slug: string;
  name: string;
  description: string;
  durationMins: number;
  tone: string;
  location: string;
  isDefault: boolean;
}

export interface ProposalsQuery {
  hostSlug: string;
  week: string;
  dur?: number;
}

export interface HoldRequest {
  hostSlug: string;
  eventTypeSlug?: string;
  startIso: string;
  durationMins: number;
}

export interface HoldResponse {
  holdId: string;
  startUtc: string;
  endUtc: string;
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
  startUtc: string;
  endUtc: string;
  name: string;
  email: string;
  notes?: string;
}

export const bookingApi = simplecalApi.injectEndpoints({
  endpoints: (build) => ({
    getHost: build.query<HostProfile, string>({
      query: (slug) => ({ url: `host/${slug}` }),
      providesTags: (_r, _e, slug) => [{ type: "Host", id: slug }],
    }),
    getEventTypes: build.query<EventType[], string>({
      query: (hostSlug) => ({ url: "event-types", params: { host: hostSlug } }),
      providesTags: (_r, _e, slug) => [{ type: "EventTypes", id: slug }],
    }),
    getProposals: build.query<ProposalSlot[], ProposalsQuery>({
      query: ({ hostSlug, week, dur }) => ({
        url: "availability",
        params: { host: hostSlug, week, dur },
      }),
      providesTags: (_r, _e, { hostSlug, week }) => [
        { type: "Proposals", id: `${hostSlug}:${week}` },
      ],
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
  useGetEventTypesQuery,
  useGetProposalsQuery,
  useHoldSlotMutation,
  useConfirmBookingMutation,
} = bookingApi;
