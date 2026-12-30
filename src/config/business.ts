export const business = {
  name: "Venky Traders",
  tagline: "Growing Better. Naturally.",
  location: "Kumelsingha, Bargarh, Odisha, India.",
  navigation: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Explore", href: "#collection" },
    { label: "Our Story", href: "#story" },
    { label: "Crop Finder", href: "#crop-finder" },
    { label: "Contact", href: "#contact" },
  ],
} as const;

export const shopSchema = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: business.name,
  description: "Fertilizer and agricultural supplies shop",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kumelsingha, Bargarh",
    addressRegion: "Odisha",
    addressCountry: "IN",
  },
};
