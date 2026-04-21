import { PARTS } from "../parts";

export function PulseDots() {
  return (
    <div data-part={PARTS.pulseDots}>
      <div data-part={PARTS.pulseDot} />
      <div data-part={PARTS.pulseDot} />
      <div data-part={PARTS.pulseDot} />
    </div>
  );
}
