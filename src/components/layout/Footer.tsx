import { ArrowUp, ArrowUpRight } from "lucide-react";
import { business } from "@/config/business";
import { Brand } from "./Brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <Brand />
          <nav aria-label="Footer navigation" className="footer-nav">
            {business.navigation.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <a className="back-top" href="#home">
            Back to top <ArrowUp size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Venky Traders</p>
          <a className="footer-location" href={business.mapsUrl} target="_blank" rel="noopener noreferrer">
            {business.location}
            <ArrowUpRight size={15} aria-hidden="true" />
            <span className="sr-only"> Open in Google Maps (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
