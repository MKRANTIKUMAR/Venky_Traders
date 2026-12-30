"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { ProductCard } from "@/components/ui/ProductCard";
import { catalogue, filterProducts } from "@/config/catalogue";
import { SectionHeading } from "@/components/ui/SectionHeading";

const categories = Array.from(new Set(catalogue.map((item) => item.category))).sort();

export function ProductPreview() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const products = filterProducts(catalogue, query, category);
  return (
    <section id="collection" className="collection-section section-space">
      <div className="container">
        <Reveal className="collection-grid">
          <SectionHeading label="Explore our store" title="Our Product Collection" />
          {!catalogue.length && (
            <div className="collection-empty">
              <h3>Catalogue coming soon</h3>
              <p>
                We’re preparing our online catalogue. Have a particular supply in mind? Bring your question to
                the shop.
              </p>
              <a className="text-link" href="#contact">
                Prepare an enquiry <ArrowUpRight size={17} />
              </a>
            </div>
          )}
        </Reveal>
        {catalogue.length > 0 && (
          <>
            <div className="filters">
              <label>
                Search products
                <input
                  type="search"
                  maxLength={120}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label>
                Category
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">All categories</option>
                  {categories.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="products" aria-live="polite">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
              {!products.length && <p>No products match your search.</p>}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
