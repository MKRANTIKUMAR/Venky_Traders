"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BotanicalPhoto } from "@/components/ui/BotanicalPhoto";
import { Reveal } from "@/components/ui/Reveal";

const chapters = [
  {
    name: "hands",
    title: "The soil",
    alt: "Dark, crumbly soil held in a pair of hands",
    text: "Long before a field turns green, there’s a handful of earth. Its texture, moisture and depth shape the first days of a seed.",
  },
  {
    name: "botanical-editorial",
    title: "The seedling",
    alt: "A seedling unfolding its first leaves in the sun",
    text: "A root reaches down and a shoot breaks the surface. Above the soil, the first leaves unfold towards the morning light.",
  },
  {
    name: "rice",
    title: "The harvest",
    alt: "Heavy heads of ripening rice with dew on the leaves",
    text: "As the grain fills, the rice heads bend under their own weight. A season of work becomes visible in the changing colour of the field.",
  },
];

export function BrandIntroduction() {
  const [index, setIndex] = useState(0);
  const chapter = chapters[index];
  return (
    <section id="story" className="intro-section section-space" aria-labelledby="intro-heading">
      <div className="container intro-grid">
        <Reveal className="intro-copy">
          <p className="eyebrow">From soil to life</p>
          <h2 id="intro-heading">
            Rooted in Trust.
            <br /> <em>Growing with Nature.</em>
          </h2>
          <p className="body-copy">
            We sell fertilizer and agricultural supplies to everyone, wherever you’re from. Whether you
            tend a kitchen garden or grow rice by the acre, you’re welcome at Venky Traders.
          </p>
        </Reveal>
        <div className="story-photo" key={chapter.name}>
          <BotanicalPhoto name={chapter.name} alt={chapter.alt} sizes="(min-width: 850px) 45vw, 100vw" />
        </div>
        <div className="story-browser" aria-label="Stages of growth" role="group">
          <div className="story-nav">
            <div aria-live="polite">
              <small>0{index + 1} / 03</small> <strong>{chapter.title}</strong>
            </div>
            <button type="button" aria-label="Previous stage" onClick={() => setIndex((index + 2) % 3)}>
              <ArrowLeft size={18} />
            </button>
            <button type="button" aria-label="Next stage" onClick={() => setIndex((index + 1) % 3)}>
              <ArrowRight size={18} />
            </button>
          </div>
          <p key={index}>{chapter.text}</p>
        </div>
      </div>
    </section>
  );
}
