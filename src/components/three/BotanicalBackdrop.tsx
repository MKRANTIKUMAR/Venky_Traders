"use client";

import dynamic from "next/dynamic";
import { Component, createContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";

const AmbientFoliageScene = dynamic(() => import("./AmbientFoliageScene"), { ssr: false });

export const MotionControl = createContext<{ paused: boolean; setPaused: (value: boolean) => void }>({
  paused: false,
  setPaused: () => {},
});

class FoliageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <div className="backdrop-fallback" /> : this.props.children;
  }
}

export function BotanicalBackdrop({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const reducedMotion = useReducedMotionPreference();
  useEffect(() => {
    const visible = new Set<Element>();
    const update = () => setActive(visible.size > 0 && !document.hidden);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio > 0) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        update();
      },
      { threshold: [0, 0.001] },
    );
    host.current
      ?.querySelectorAll("main > section:not(.hero,.panorama), footer")
      .forEach((node) => observer.observe(node));
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (!active || supported !== null) return;
    const gl = document.createElement("canvas").getContext("webgl2");
    const available = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    const frame = requestAnimationFrame(() => setSupported(available));
    return () => cancelAnimationFrame(frame);
  }, [active, supported]);

  return (
    <MotionControl.Provider value={{ paused, setPaused }}>
      <div className="botanical-content" ref={host}>
        <div className="botanical-backdrop" aria-hidden="true">
          {supported && (
            <FoliageBoundary>
              <AmbientFoliageScene reducedMotion={reducedMotion || !active || paused} />
            </FoliageBoundary>
          )}
          {supported === false && <div className="backdrop-fallback" />}
        </div>
        {children}
      </div>
    </MotionControl.Provider>
  );
}
