import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const TAG_TYPES = [
  "Proposals",
  "Bookings",
  "Availability",
  "Dashboard",
  "Host",
  "EventTypes",
  "Me",
] as const;

export type SimpleCalTagType = (typeof TAG_TYPES)[number];

export const simplecalApi = createApi({
  reducerPath: "simplecalApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
    credentials: "same-origin",
  }),
  tagTypes: TAG_TYPES as unknown as SimpleCalTagType[],
  endpoints: () => ({}),
});
