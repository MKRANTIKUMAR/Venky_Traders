"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { reveal } from "@/lib/animations";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";

export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reducedMotion = useReducedMotionPreference();
  return (
    <motion.div
      className={`reveal ${className}`}
      variants={reveal}
      initial={false}
      whileInView={reducedMotion ? undefined : "visible"}
      viewport={{ once: true, margin: "0px 0px -30px 0px" }}
    >
      {children}
    </motion.div>
  );
}
