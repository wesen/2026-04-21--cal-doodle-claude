import { simplecalApi } from "./base";
import type { Tone } from "../../types";

export interface WeeklyHoursDay {
  day: number; // 0 Mon - 6 Sun
  enabled: boolean;
  start: string; // "09:00"
  end: string;   // "17:00"
}

export interface AvailabilityRule {
  id: string;
  text: string;
  tone: Tone;
}

export const availabilityApi = simplecalApi.injectEndpoints({
  endpoints: (build) => ({
    getWeeklyHours: build.query<WeeklyHoursDay[], void>({
      query: () => ({ url: "availability/hours" }),
      providesTags: ["Availability"],
    }),
    getRules: build.query<AvailabilityRule[], void>({
      query: () => ({ url: "availability/rules" }),
      providesTags: ["Availability"],
    }),
    addRule: build.mutation<AvailabilityRule, { text: string }>({
      query: (body) => ({ url: "availability/rules", method: "POST", body }),
      invalidatesTags: ["Availability"],
    }),
    removeRule: build.mutation<void, string>({
      query: (id) => ({ url: `availability/rules/${id}`, method: "DELETE" }),
      invalidatesTags: ["Availability"],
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
