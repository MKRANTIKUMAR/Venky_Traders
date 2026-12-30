"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { ProductCard } from "@/components/ui/ProductCard";
import { BotanicalPhoto } from "@/components/ui/BotanicalPhoto";
import { catalogue, filterProducts } from "@/config/catalogue";

const crops = Array.from(new Set(catalogue.flatMap((item) => item.verifiedCrops))).sort();

export function CropFinderPreview() {
  const [crop, setCrop] = useState("");
  return (
    <section id="crop-finder" className="crop-section panorama">
      <BotanicalPhoto name="rice" alt="Golden rice panicles catching the light among green blades" />
      <div className="container">
        <Reveal className="panorama-copy">
          <p className="eyebrow">Crop finder</p>
          <h2>
            Every Crop Has <em>Its Own Journey.</em>
          </h2>
          {crops.length ? (
            <label>
              Choose your crop
              <select value={crop} onChange={(e) => setCrop(e.target.value)}>
                <option value="">Select a crop</option>
                {crops.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          ) : (
            <p className="body-copy">
              Crop matching is coming soon. For now, include your crop and growth stage in a question for the
              shop.
            </p>
          )}
          <a href="#contact" className="text-link">
            Ask about a crop <ArrowUpRight size={17} />
          </a>
        </Reveal>
        {crop && (
          <div className="products" aria-live="polite">
            {filterProducts(catalogue, "", "", crop).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
