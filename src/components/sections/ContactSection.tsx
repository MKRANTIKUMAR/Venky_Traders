import { ArrowUpRight, Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { business } from "@/config/business";

const pendingDetails = [
  { label: "Phone", icon: Phone },
  { label: "WhatsApp", icon: MessageCircle },
  { label: "Business hours", icon: Clock3 },
];

export function ContactSection() {
  return (
    <section id="contact" className="contact-section section-space">
      <div className="container contact-grid">
        <Reveal>
          <SectionHeading label="Contact" title="Find Us" />
          <div className="shop-location">
            <p className="location-line">
              <MapPin size={21} aria-hidden="true" />
              {business.location}
            </p>
            <a className="button button--dark" href={business.mapsUrl} target="_blank" rel="noopener noreferrer">
              Open in Google Maps
              <ArrowUpRight size={18} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div className="contact-details">
            {pendingDetails.map(({ label, icon: Icon }) => (
              <div className="contact-detail" key={label}>
                <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
                <h3>{label}</h3>
                <p>Coming soon</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
