import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  ChatTurn,
  ParseWindow,
  ParsedAvailability,
  ProposalSlot,
  Tone,
} from "../types";
import type { Booking, HoldResponse } from "./api/bookingApi";

export type BookingStage =
  | "entry"
  | "parsing"
  | "proposals"
  | "slotPicked"
  | "details"
  | "confirmed"
  | "conflict"
  | "refine"
  | "empty";

export interface BookingState {
  hostSlug: string;
  week: string;
  durationMins: number;
  stage: BookingStage;
  selectedSlot: ProposalSlot | null;
  activeHold: HoldResponse | null;
  lastBooking: Booking | null;
  chatDraft: string;
  chatMessages: ChatTurn[];
  chatParsed: ParsedAvailability | null;
  parseTone: Tone | null;
}

function currentIsoWeek(d: Date = new Date()): string {
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dow);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

const initialState: BookingState = {
  hostSlug: "shawn",
  week: currentIsoWeek(),
  durationMins: 30,
  stage: "entry",
  selectedSlot: null,
  activeHold: null,
  lastBooking: null,
  chatDraft: "",
  chatMessages: [],
  chatParsed: null,
  parseTone: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    setHostSlug(state, action: PayloadAction<string>) {
      state.hostSlug = action.payload;
    },
    setWeek(state, action: PayloadAction<string>) {
      state.week = action.payload;
      state.selectedSlot = null;
      state.activeHold = null;
    },
    setDuration(state, action: PayloadAction<number>) {
      state.durationMins = action.payload;
    },
    setStage(state, action: PayloadAction<BookingStage>) {
      state.stage = action.payload;
    },
    setChatDraft(state, action: PayloadAction<string>) {
      state.chatDraft = action.payload;
    },
    selectSlot(state, action: PayloadAction<ProposalSlot | null>) {
      state.selectedSlot = action.payload;
      state.activeHold = null;
      state.stage = action.payload ? "slotPicked" : "proposals";
    },
    holdAcquired(state, action: PayloadAction<HoldResponse>) {
      state.activeHold = action.payload;
    },
    holdCleared(state) {
      state.activeHold = null;
    },
    bookingConfirmed(state, action: PayloadAction<Booking>) {
      state.lastBooking = action.payload;
      state.selectedSlot = null;
      state.activeHold = null;
      state.stage = "confirmed";
    },
    chatAppendUser(state, action: PayloadAction<{ text: string; time: string }>) {
      state.chatMessages.push({
        role: "user",
        text: action.payload.text,
        time: action.payload.time,
      });
      state.chatDraft = "";
    },
    chatStartAssistant(state, action: PayloadAction<{ time: string }>) {
      state.chatMessages.push({
        role: "assistant",
        text: "",
        time: action.payload.time,
        streaming: true,
      });
    },
    chatAppendAssistantDelta(state, action: PayloadAction<string>) {
      const last = state.chatMessages[state.chatMessages.length - 1];
      if (last && last.role === "assistant") {
        last.text += action.payload;
      }
    },
    chatFinishAssistant(state) {
      const last = state.chatMessages[state.chatMessages.length - 1];
      if (last && last.role === "assistant") {
        last.streaming = false;
      }
    },
    chatSetParsed(state, action: PayloadAction<ParsedAvailability | null>) {
      state.chatParsed = action.payload;
      state.parseTone = action.payload?.tone ?? null;
      if (action.payload?.durationMins) {
        state.durationMins = action.payload.durationMins;
      }
    },
    chatClear(state) {
      state.chatMessages = [];
      state.chatParsed = null;
      state.chatDraft = "";
      state.parseTone = null;
    },
    reset() {
      return { ...initialState, week: currentIsoWeek() };
    },
  },
});

export const {
  setHostSlug,
  setWeek,
  setDuration,
  setStage,
  setChatDraft,
  selectSlot,
  holdAcquired,
  holdCleared,
  bookingConfirmed,
  chatAppendUser,
  chatStartAssistant,
  chatAppendAssistantDelta,
  chatFinishAssistant,
  chatSetParsed,
  chatClear,
  reset,
} = bookingSlice.actions;

export { currentIsoWeek };

export type { ParseWindow };

export default bookingSlice.reducer;
