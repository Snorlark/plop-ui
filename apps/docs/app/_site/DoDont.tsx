import { CheckIcon, CloseIcon } from "@plop-ui/react";
import type { ReactNode } from "react";

export interface DoDontExample {
  /** A small picture of the rule, built from PlopUI components. It is decorative: the text beside it says the same thing. */
  do?: ReactNode;
  dont?: ReactNode;
}

/**
 * "Use it well": a Do card and a Don't card. When a page has an example, a small drawing of the rule
 * sits above each sentence. Pages without one keep the two text cards.
 *
 * The drawings are `inert` and `aria-hidden`: they show the rule but aren't controls, so they add no
 * tab stops and screen readers only hear the sentence. The Don't card is marked with a cross, the word
 * and a dashed frame, never color alone.
 */
export function DoDont({ doText, dontText, example }: { doText: string; dontText: string; example?: DoDontExample }) {
  return (
    <div className="doc-dodont">
      <div className="doc-dodont__do">
        <span className="doc-dodont__label">
          <CheckIcon size={18} aria-hidden="true" />
          Do
        </span>
        {example?.do && (
          <div className="doc-dodont__example" aria-hidden="true" inert>
            {example.do}
          </div>
        )}
        <span className="doc-dodont__text">{doText}</span>
      </div>
      <div className="doc-dodont__dont">
        <span className="doc-dodont__label">
          <CloseIcon size={18} aria-hidden="true" />
          Don&apos;t
        </span>
        {example?.dont && (
          <div className="doc-dodont__example doc-dodont__example--dont" aria-hidden="true" inert>
            {example.dont}
          </div>
        )}
        <span className="doc-dodont__text">{dontText}</span>
      </div>
    </div>
  );
}
