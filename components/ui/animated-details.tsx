"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { toggleDetails } from "@/lib/animate-details";

type AnimatedDetailsProps = {
  summary: ReactNode;
  children: ReactNode;
  /** Only one of the group stays open. */
  group?: string;
  isOpen?: boolean;
  className?: string;
  summaryClassName: string;
  markerClassName: string;
  contentClassName: string;
};

/** A native <details> that slides. Without JavaScript, or with reduced motion, it still opens, just at once. */
export function AnimatedDetails(props: AnimatedDetailsProps) {
  const {
    summary,
    children,
    group,
    isOpen,
    className = "",
    summaryClassName,
    markerClassName,
    contentClassName,
  } = props;
  const details = useRef<HTMLDetailsElement>(null);

  // The browser closes the rest of a named group instantly, so take that job over.
  useEffect(() => details.current?.removeAttribute("name"), []);

  return (
    <details ref={details} name={group} data-group={group} open={isOpen} className={`group ${className}`}>
      <summary
        onClick={(event) => {
          event.preventDefault();
          toggleDetails(details.current!);
        }}
        className={`flex list-none items-center [&::-webkit-details-marker]:hidden ${summaryClassName}`}
      >
        {summary}
        <span
          aria-hidden="true"
          className={`grid flex-none place-items-center rounded-full transition-transform duration-[380ms] ease-in-out group-[[open]:not([data-closing])]:rotate-45 ${markerClassName}`}
        >
          +
        </span>
      </summary>
      <div data-content className="overflow-hidden">
        <div className={contentClassName}>{children}</div>
      </div>
    </details>
  );
}
