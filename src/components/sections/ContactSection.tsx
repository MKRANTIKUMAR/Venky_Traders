import { Clock3, Map, MapPin, MessageCircle, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { business } from "@/config/business";

const pendingDetails = [
  { label: "Phone", icon: Phone },
  { label: "WhatsApp", icon: MessageCircle },
  { label: "Business hours", icon: Clock3 },
  { label: "Exact map location", icon: Map },
];

export function ContactSection() {
  return (
    <section id="contact" className="contact-section section-space">
      <div className="container contact-grid">
        <Reveal>
          <SectionHeading label="Contact" title="Find Us" />
          <p className="location-line">
            <MapPin size={21} aria-hidden="true" />
            {business.location}
          </p>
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
