"use client";

import { useEffect, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";

/**
 * Smoothly tweens between numeric values (used by the cost simulator). Under
 * reduced motion it renders the value directly with no spring. Formatting is
 * caller-supplied so output stays tabular.
 */
export function AnimatedNumber({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <span className={className}>{format(value)}</span>;
  return <SpringNumber value={value} format={format} className={className} />;
}

function SpringNumber({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const spring = useSpring(value, { stiffness: 140, damping: 22, mass: 0.6 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useMotionValueEvent(spring, "change", (v) => setDisplay(v));

  return <span className={className}>{format(display)}</span>;
}
