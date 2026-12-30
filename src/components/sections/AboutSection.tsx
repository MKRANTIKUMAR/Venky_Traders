import { BotanicalPhoto } from "@/components/ui/BotanicalPhoto";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { business } from "@/config/business";

export function AboutSection() {
  return (
    <section id="about" className="about-section panorama">
      <BotanicalPhoto
        name="paddy"
        alt="Green paddy fields divided by narrow paths and water channels at dawn"
      />
      <div className="container">
        <Reveal className="panorama-copy">
          <p className="eyebrow">Kumelsingha · Odisha</p>
          <h2>
            About <em>Venky Traders</em>
          </h2>
          <p className="body-copy">
            Venky Traders is a fertilizer and agricultural supplies shop in {business.location} We believe a
            good conversation starts with your field, the crop you’re growing and what you need this season.
          </p>
          <Button href="#contact" variant="outline">
            Get in Touch
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
