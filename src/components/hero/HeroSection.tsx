"use client";

import { useContext, useState } from "react";
import { MotionControl } from "@/components/three/BotanicalBackdrop";
import { ArrowDown, Pause, Play, RotateCcw } from "lucide-react";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";
import { PlantStudy } from "@/components/three/PlantStudy";
import { Button } from "@/components/ui/Button";

export function HeroSection() {
  const [replayKey, setReplayKey] = useState(0);
  const [sceneAvailable, setSceneAvailable] = useState(false);
  const { paused, setPaused } = useContext(MotionControl);
  const reducedMotion = useReducedMotionPreference();

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-landscape" aria-hidden="true" />
      <div className="container hero-layout">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">YOUR TRUSTED AGRICULTURAL PARTNER</p>
          <h1 id="hero-title">
            <span>VENKY</span> <span>TRADERS</span>
          </h1>
          <p className="hero-tagline">Growing Better. Naturally.</p>
          <p className="hero-description">
            Rooted in trust. Inspired by nature. Committed to better agriculture.
          </p>
          <div className="hero-actions">
            <Button href="#collection">Explore Our Store</Button>
            <Button href="#contact" variant="outline">
              Get in Touch
            </Button>
          </div>
        </div>
      </div>
      <div className="study-frame">
        <PlantStudy replayKey={replayKey} paused={paused} onAvailability={setSceneAvailable} />
      </div>
      <div className="container hero-rail">
        <a href="#about" className="scroll-link">
          <span>
            <ArrowDown size={17} />
          </span>
          Scroll to explore
        </a>
        {sceneAvailable && !reducedMotion && (
          <div className="scene-controls">
            <button
              type="button"
              onClick={() => {
                setPaused(false);
                setReplayKey((k) => k + 1);
              }}
              aria-label="Replay plant growth animation"
            >
              <RotateCcw size={17} />
              Replay
            </button>
            <button
              type="button"
              className="pause"
              aria-label={paused ? "Resume plant animation" : "Pause plant animation"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
