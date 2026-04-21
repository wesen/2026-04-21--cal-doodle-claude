import React from "react";
import { PARTS } from "../parts";
import { Eyebrow } from "./Eyebrow";
import { Duration } from "./Duration";

interface HostProps {
  name?: string;
  initial?: string;
  duration?: string;
  blurb?: React.ReactNode;
}

export function Host({
  name = "Shawn Chen",
  initial = "S",
  duration = "30m",
  blurb,
}: HostProps) {
  return (
    <>
      <div data-part={PARTS.host}>
        <div data-part={PARTS.hostAvatar}>{initial}</div>
        <div>
          <Eyebrow>Host</Eyebrow>
          <div data-part={PARTS.hostName}>{name}</div>
        </div>
      </div>
      {blurb && <div data-part={PARTS.hostBlurb}>{blurb}</div>}
      <Duration value={duration} />
    </>
  );
}
