import { simplecalApi } from "./base";
import type { Tone } from "../../types";

export interface WeeklyHoursDay {
  day: number;     // 0 Mon - 6 Sun (matches backend DayOfWeek)
  enabled: boolean;
  startMin: number; // minutes since midnight
  endMin: number;
}

export interface AvailabilityRule {
  id: number;
  text: string;
  tone: Tone;
  kind?: string;
}

export const availabilityApi = simplecalApi.injectEndpoints({
  endpoints: (build) => ({
    getWeeklyHours: build.query<WeeklyHoursDay[], string>({
      query: (hostSlug) => ({
        url: "availability/hours",
        params: { host: hostSlug },
      }),
      providesTags: (_r, _e, slug) => [
        { type: "Availability", id: `${slug}:hours` },
      ],
    }),
    getRules: build.query<AvailabilityRule[], string>({
      query: (hostSlug) => ({
        url: "availability/rules",
        params: { host: hostSlug },
      }),
      providesTags: (_r, _e, slug) => [
        { type: "Availability", id: `${slug}:rules` },
      ],
    }),
    addRule: build.mutation<
      AvailabilityRule,
      { hostSlug: string; text: string; tone?: Tone; kind?: string }
    >({
      query: ({ hostSlug, text, tone, kind }) => ({
        url: "availability/rules",
        method: "POST",
        params: { host: hostSlug },
        body: { text, tone, kind },
      }),
      invalidatesTags: (_r, _e, { hostSlug }) => [
        { type: "Availability", id: `${hostSlug}:rules` },
        { type: "Proposals", id: `${hostSlug}:*` },
      ],
    }),
    removeRule: build.mutation<void, { hostSlug: string; id: number }>({
      query: ({ hostSlug, id }) => ({
        url: `availability/rules/${id}`,
        method: "DELETE",
        params: { host: hostSlug },
      }),
      invalidatesTags: (_r, _e, { hostSlug }) => [
        { type: "Availability", id: `${hostSlug}:rules` },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetWeeklyHoursQuery,
  useGetRulesQuery,
  useAddRuleMutation,
  useRemoveRuleMutation,
} = availabilityApi;
