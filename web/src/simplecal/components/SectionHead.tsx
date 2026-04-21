import React from "react";
import { PARTS } from "../parts";
import { Eyebrow } from "./Eyebrow";

interface SectionHeadProps {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  right?: React.ReactNode;
}

export function SectionHead({ title, eyebrow, right }: SectionHeadProps) {
  return (
    <div data-part={PARTS.sectionHead}>
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <div data-part={PARTS.sectionHeadTitle}>{title}</div>
      </div>
      {right && <div data-part={PARTS.sectionHeadRight}>{right}</div>}
    </div>
  );
}
