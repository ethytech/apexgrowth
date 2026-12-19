"use client";

import * as m from "motion/react-m";
import type { Variants } from "motion/react";

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

const viewport = { once: true, margin: "0px 0px -80px 0px" };

type Props = { children: React.ReactNode; className?: string };

export function Stagger({ children, className }: Props) {
  return (
    <m.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
    >
      {children}
    </m.div>
  );
}

export function StaggerItem({ children, className }: Props) {
  return (
    <m.div data-reveal className={className} variants={item}>
      {children}
    </m.div>
  );
}

export function StaggerList({ children, className }: Props) {
  return (
    <m.ul
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
    >
      {children}
    </m.ul>
  );
}

export function StaggerListItem({ children, className }: Props) {
  return (
    <m.li data-reveal className={className} variants={item}>
      {children}
    </m.li>
  );
}