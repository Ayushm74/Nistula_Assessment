import Link from "next/link";
import { Instagram, Mail, MessageCircle, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer id="contact" className="border-t border-white/10 bg-[#0d0705] py-12">
      <div className="section-shell grid gap-8 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <h2 className="font-playfair text-4xl">Nistula</h2>
          <p className="mt-4 max-w-md text-white/62">Luxury villas, discreet service, and AI-assisted guest care for effortless Goa escapes.</p>
        </div>
        <div className="grid gap-3">
          <h3 className="font-oswald uppercase tracking-[0.18em] text-nistula-ember">Contact</h3>
          <a className="flex items-center gap-2 text-white/72" href="https://wa.me/919999999999">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a className="flex items-center gap-2 text-white/72" href="tel:+919999999999">
            <Phone className="h-4 w-4" /> +91 99999 99999
          </a>
          <a className="flex items-center gap-2 text-white/72" href="mailto:stay@nistula.life">
            <Mail className="h-4 w-4" /> stay@nistula.life
          </a>
        </div>
        <div className="grid gap-3">
          <h3 className="font-oswald uppercase tracking-[0.18em] text-nistula-ember">Social</h3>
          <Link className="flex items-center gap-2 text-white/72" href="/">
            <Instagram className="h-4 w-4" /> Instagram
          </Link>
          <Link className="text-white/72" href="/admin">
            Admin
          </Link>
          <Link className="text-white/72" href="/dashboard">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
