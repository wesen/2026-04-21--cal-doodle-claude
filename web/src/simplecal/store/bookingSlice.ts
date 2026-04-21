import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ProposalSlot } from "../types";

export interface BookingState {
  draft: string;
  selectedSlotIdx: number | null;
  holdExpiresAt: string | null;
  proposals: ProposalSlot[];
}

const initialState: BookingState = {
  draft: "",
  selectedSlotIdx: null,
  holdExpiresAt: null,
  proposals: [],
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    setDraft(state, action: PayloadAction<string>) {
      state.draft = action.payload;
    },
    setProposals(state, action: PayloadAction<ProposalSlot[]>) {
      state.proposals = action.payload;
      state.selectedSlotIdx = null;
    },
    selectSlot(state, action: PayloadAction<number | null>) {
      state.selectedSlotIdx = action.payload;
    },
    setHold(state, action: PayloadAction<string | null>) {
      state.holdExpiresAt = action.payload;
    },
    resetBooking() {
      return initialState;
    },
  },
});

export const {
  setDraft,
  setProposals,
  selectSlot,
  setHold,
  resetBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;
