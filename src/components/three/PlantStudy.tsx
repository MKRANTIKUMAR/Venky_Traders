"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";

const PlantScene = dynamic(() => import("./PlantScene"), { ssr: false });

function StudyFallback() {
  return (
    <div className="study-fallback">
      <span className="sr-only">Botanical study · 3D view unavailable</span>
    </div>
  );
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? <StudyFallback /> : this.props.children;
  }
}

export function PlantStudy({
  replayKey,
  paused,
  onAvailability,
}: {
  replayKey: number;
  paused: boolean;
  onAvailability: (available: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [active, setActive] = useState(true);
  const [mobile, setMobile] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    const node = host.current;
    function onLost() {
      setSupported(false);
      onAvailability(false);
    }
    node?.addEventListener("webglcontextlost", onLost, true);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    const available = !!context;
    const renderer = context?.getExtension("WEBGL_debug_renderer_info");
    const software =
      renderer && /swiftshader|llvmpipe/i.test(context?.getParameter(renderer.UNMASKED_RENDERER_WEBGL));
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    const media = window.matchMedia("(max-width: 767px), (max-width: 1024px) and (max-aspect-ratio: 9/10)");
    const update = () => setMobile(media.matches);
    const frame = requestAnimationFrame(() => {
      setSupported(available);
      setLowPower(!!software || navigator.hardwareConcurrency <= 4);
      update();
    });
    media.addEventListener("change", update);
    let visible = true;
    const sync = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    if (host.current) observer.observe(host.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      node?.removeEventListener("webglcontextlost", onLost, true);
      cancelAnimationFrame(frame);
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", sync);
      observer.disconnect();
    };
  }, [onAvailability]);

  function handleError() {
    setSupported(false);
    onAvailability(false);
  }

  return (
    <div ref={host} className="plant-study">
      <noscript>
        <div className="study-fallback" />
      </noscript>
      {supported === false && <StudyFallback />}
      {supported && (
        <SceneBoundary onError={handleError}>
          <PlantScene
            replayKey={replayKey}
            reducedMotion={reducedMotion}
            mobile={mobile}
            lowPower={lowPower}
            active={active && !paused}
            onReady={onAvailability}
          />
        </SceneBoundary>
      )}
    </div>
  );
}
