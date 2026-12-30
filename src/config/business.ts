export const business = {
  name: "Venky Traders",
  tagline: "Growing Better. Naturally.",
  location: "Kumelsingha, Bargarh, Odisha, India.",
  mapsUrl: "https://maps.app.goo.gl/ysGvsWUcWNadAKty8",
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
  hasMap: business.mapsUrl,
  geo: {
    "@type": "GeoCoordinates",
    latitude: 21.3877597,
    longitude: 83.8531212,
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kumelsingha, Bargarh",
    addressRegion: "Odisha",
    addressCountry: "IN",
  },
};
