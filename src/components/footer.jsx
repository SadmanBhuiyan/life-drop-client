import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/logo";
import XLogo from "@/components/x-logo";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-base-300 bg-base-200 text-base-content">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-base-content/70">
            Life Drop is a simple blood donation network that connects people
            who need blood with willing donors nearby. One small act can save a
            life.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-bold tracking-wide uppercase">
            Explore
          </h3>
          <ul className="space-y-2.5 text-sm text-base-content/70">
            <li>
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li>
              <Link href="/donation-requests" className="hover:text-primary">
                Donation Requests
              </Link>
            </li>
            <li>
              <Link href="/donors" className="hover:text-primary">
                Search Donors
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-primary">
                Login
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-primary">
                Register
              </Link>
            </li>
          </ul>

          <div className="mt-5">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Life Drop on X"
              className="flex size-10 items-center justify-center rounded-full bg-base-300 text-base-content/80 transition hover:bg-primary hover:text-primary-content"
            >
              <XLogo className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-bold tracking-wide uppercase">
            Contact
          </h3>
          <ul className="space-y-3 text-sm text-base-content/70">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>Dhaka, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-primary" />
              <a href="tel:+8801700000111" className="hover:text-primary">
                +880 1700 000 111
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-primary" />
              <a href="mailto:hello@lifedrop.test" className="hover:text-primary">
                hello@lifedrop.test
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-base-300">
        <div className="page-shell flex flex-col items-center justify-between gap-2 py-5 text-xs text-base-content/55 sm:flex-row">
          <p>© Life Drop. All rights reserved.</p>
          <p>Donate blood. Share life.</p>
        </div>
      </div>
    </footer>
  );
}
