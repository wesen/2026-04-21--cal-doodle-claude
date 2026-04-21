import { simplecalApi } from "./base";
import type { Tone } from "../../types";

export interface DashboardStat {
  label: string;
  value: string;
  sub: string;
  tone: Tone | "ink";
}

export interface UpcomingMeeting {
  id: string;
  day: string;
  time: string;
  name: string;
  title: string;
  tone: Tone | "ink";
}

export interface DashboardPayload {
  stats: DashboardStat[];
  upcoming: UpcomingMeeting[];
}

export const dashboardApi = simplecalApi.injectEndpoints({
  endpoints: (build) => ({
    getDashboard: build.query<DashboardPayload, void>({
      query: () => ({ url: "dashboard" }),
      providesTags: ["Dashboard"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetDashboardQuery } = dashboardApi;
