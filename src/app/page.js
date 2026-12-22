import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplet,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { BLOOD_GROUPS } from "@/lib/constants";

const steps = [
  {
    icon: HeartPulse,
    title: "Ask for help",
    text: "A patient or volunteer posts the blood group, hospital and time. Every request stays clear and easy to understand.",
  },
  {
    icon: Search,
    title: "Step in to donate",
    text: "Donors browse open requests or search by blood group and location, then confirm with one tap.",
  },
  {
    icon: CheckCircle2,
    title: "Keep everyone in the loop",
    text: "The request moves from pending to in progress to done, so everyone knows where things stand.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-accent/60 via-base-100 to-base-100" />
          <div className="page-shell grid gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-base-100/80 px-3.5 py-1.5 text-xs font-bold tracking-[0.18em] text-primary uppercase">
                <Droplet className="size-3.5 fill-current" />
                Blood donation, made human
              </span>

              <h1 className="display-title mt-5 max-w-2xl">
                A small drop can mean a{" "}
                <span className="text-primary">whole tomorrow.</span>
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-base-content/70">
                Life Drop connects people who need blood with willing donors
                nearby. Join as a donor, respond to a request and help save a
                life in your community.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="btn btn-primary btn-lg rounded-full"
                >
                  Join as a donor <ArrowRight className="size-5" />
                </Link>
                <Link
                  href="/donors"
                  className="btn btn-outline btn-lg rounded-full"
                >
                  Search Donors
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-base-content/65">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 text-secondary" />
                  Private details stay protected
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock className="size-4 text-secondary" />
                  Respond in minutes
                </span>
              </div>
            </div>

            <div className="card border border-base-300 bg-base-100 shadow-xl">
              <div className="card-body gap-5 p-7 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="eyebrow text-primary">Every group counts</span>
                  <span className="badge badge-accent badge-sm">Simple &amp; free</span>
                </div>

                <div>
                  <h2 className="text-2xl font-semibold sm:text-3xl">
                    Find the right match, right when it matters.
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                    Search by blood group, district and upazila to find donors
                    or open requests close to you.
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {BLOOD_GROUPS.map((group) => (
                    <span
                      key={group}
                      className="rounded-xl border border-base-300 bg-base-200 py-2.5 text-center text-sm font-bold"
                    >
                      {group}
                    </span>
                  ))}
                </div>

                <div className="divider my-0" />

                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-content">
                      <UserPlus className="size-3.5" />
                    </span>
                    <span>
                      <strong className="font-semibold">Create an account</strong>{" "}
                      as a donor in a couple of minutes.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-content">
                      <HeartPulse className="size-3.5" />
                    </span>
                    <span>
                      <strong className="font-semibold">Respond to requests</strong>{" "}
                      and track the donation status.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-content">
                      <ShieldCheck className="size-3.5" />
                    </span>
                    <span>
                      <strong className="font-semibold">Stay safe</strong> with
                      clear, private request details.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="page-shell py-8 lg:py-12">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow text-primary">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Three simple steps from request to relief.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.title}
                className="card border border-base-300 bg-base-100 transition-shadow hover:shadow-md"
              >
                <div className="card-body p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-content">
                      <step.icon className="size-5" />
                    </span>
                    <span className="font-display text-3xl font-semibold text-base-content/15">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-base-content/65">
                    {step.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="page-shell py-12 lg:py-16">
          <div className="grid gap-8 rounded-3xl border border-primary/10 bg-accent/45 p-8 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="eyebrow text-primary">We are here to help</p>
              <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Questions before you donate?
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-base-content/70">
                Reach out to the Life Drop team for help with requests,
                donations or your account. If someone is in immediate danger,
                please call the national emergency hotline{" "}
                <a
                  href="tel:999"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  999
                </a>{" "}
                right away.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href="tel:+8801700000111"
                className="flex items-center gap-4 rounded-2xl bg-base-100 p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Phone className="size-5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold tracking-wide text-base-content/55 uppercase">
                    Call us
                  </span>
                  <span className="font-semibold">+880 1700 000 111</span>
                </span>
              </a>

              <a
                href="mailto:hello@lifedrop.test"
                className="flex items-center gap-4 rounded-2xl bg-base-100 p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Mail className="size-5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold tracking-wide text-base-content/55 uppercase">
                    Email
                  </span>
                  <span className="font-semibold">hello@lifedrop.test</span>
                </span>
              </a>

              <div className="flex items-center gap-4 rounded-2xl bg-base-100 p-4 shadow-sm">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <MapPin className="size-5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold tracking-wide text-base-content/55 uppercase">
                    Based in
                  </span>
                  <span className="font-semibold">Dhaka, Bangladesh</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
