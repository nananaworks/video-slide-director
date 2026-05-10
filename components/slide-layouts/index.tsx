"use client";

import type { LayoutType, Palette, Slide } from "@/types";
import { OpeningHookSlide } from "./OpeningHookSlide";
import { ProblemDetailSlide } from "./ProblemDetailSlide";
import { SolutionIntroSlide } from "./SolutionIntroSlide";
import { FeatureCardsSlide } from "./FeatureCardsSlide";
import { DataHighlightSlide } from "./DataHighlightSlide";
import { BeforeAfterSlide } from "./BeforeAfterSlide";
import { CaseStudySlide } from "./CaseStudySlide";
import { CtaSlide } from "./CtaSlide";

export const LAYOUT_LABEL: Record<LayoutType, string> = {
  "opening-hook": "Opening Hook",
  "problem-detail": "Problem Detail",
  "solution-intro": "Solution Intro",
  "feature-cards": "Feature Cards",
  "data-highlight": "Data Highlight",
  "before-after": "Before / After",
  "case-study": "Case Study",
  cta: "CTA",
};

export function SlideLayoutRouter({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  switch (slide.layoutType) {
    case "opening-hook":
      return <OpeningHookSlide slide={slide} palette={palette} />;
    case "problem-detail":
      return <ProblemDetailSlide slide={slide} palette={palette} />;
    case "solution-intro":
      return <SolutionIntroSlide slide={slide} palette={palette} />;
    case "feature-cards":
      return <FeatureCardsSlide slide={slide} palette={palette} />;
    case "data-highlight":
      return <DataHighlightSlide slide={slide} palette={palette} />;
    case "before-after":
      return <BeforeAfterSlide slide={slide} palette={palette} />;
    case "case-study":
      return <CaseStudySlide slide={slide} palette={palette} />;
    case "cta":
      return <CtaSlide slide={slide} palette={palette} />;
    default:
      return <OpeningHookSlide slide={slide} palette={palette} />;
  }
}
