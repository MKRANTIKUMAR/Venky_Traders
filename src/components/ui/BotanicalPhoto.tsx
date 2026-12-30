"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";

export function BotanicalPhoto({
  name,
  alt,
  sizes = "(max-width: 1199px) 1200px, 100vw",
}: {
  name: string;
  alt: string;
  sizes?: string;
}) {
  const frame = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  return (
    <figure ref={frame} className="botanical-photo">
      <motion.div className="photo-motion" style={{ y: reducedMotion ? 0 : y }}>
        <Image src={`/images/${name}.webp`} alt={alt} fill sizes={sizes} />
      </motion.div>
    </figure>
  );
}
