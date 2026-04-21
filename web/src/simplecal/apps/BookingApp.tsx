import { EntryPage, ParsingPage, ProposalsPage, SlotPickedPage, DetailsPage, ConflictPage, RefinePage, ConfirmedPage, EmptyPage } from "../pages/booking";
import { setStage, type BookingStage, useAppDispatch, useAppSelector } from "../store";

const STAGES: ReadonlyArray<{ key: BookingStage; label: string; Page: () => React.JSX.Element }> = [
  { key: "entry", label: "Entry", Page: EntryPage },
  { key: "parsing", label: "Parsing", Page: ParsingPage },
  { key: "proposals", label: "Proposals", Page: ProposalsPage },
  { key: "slotPicked", label: "Slot picked", Page: SlotPickedPage },
  { key: "details", label: "Details", Page: DetailsPage },
  { key: "conflict", label: "Conflict", Page: ConflictPage },
  { key: "refine", label: "Refine", Page: RefinePage },
  { key: "confirmed", label: "Confirmed", Page: ConfirmedPage },
  { key: "empty", label: "No availability", Page: EmptyPage },
];

export function BookingApp() {
  const stage = useAppSelector((s) => s.booking.stage);
  const dispatch = useAppDispatch();
  const Current = STAGES.find((s) => s.key === stage)?.Page ?? EntryPage;
  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 999,
          display: "flex",
          gap: 4,
          padding: 4,
          background: "var(--color-card)",
          border: "1px solid var(--color-line)",
          borderRadius: 999,
          boxShadow: "var(--shadow-card)",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          flexWrap: "wrap",
          maxWidth: 560,
        }}
      >
        {STAGES.map((s) => (
          <button
            key={s.key}
            onClick={() => dispatch(setStage(s.key))}
            style={{
              border: "none",
              background: stage === s.key ? "var(--color-ink)" : "transparent",
              color: stage === s.key ? "var(--color-card)" : "var(--color-ink-2)",
              padding: "4px 10px",
              borderRadius: 999,
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: "inherit",
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      <Current />
    </>
  );
}
