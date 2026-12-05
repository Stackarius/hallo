import Link from "next/link";
import { ArrowRight, Globe2, ShieldCheck, Sparkles } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

const productLinks = [
  { href: "/esims", label: "International eSIMs" },
  { href: "/numbers", label: "Virtual numbers" },
  { href: "/search", label: "Search plans" },
];

const companyLinks = [
  { href: "/#features", label: "Why Hallo" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#coverage", label: "Coverage" },
];

const destinationLinks = [
  { href: "/esims/us", label: "United States" },
  { href: "/esims/gb", label: "United Kingdom" },
  { href: "/esims/ca", label: "Canada" },
  { href: "/esims/fr", label: "France" },
];

const supportLinks = [
  { href: "/account/support", label: "Help center" },
  { href: "/account/support", label: "Contact us" },
  { href: "/account", label: "My account" },
];

const socials = [
  {
    label: "X",
    href: "#",
    path: "M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3l7.3-8.3L2.5 2h6.3l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z",
  },
  {
    label: "LinkedIn",
    href: "#",
    path: "M6.94 5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0ZM3.4 8.6h3.1V21H3.4V8.6Zm5.06 0h2.97v1.7h.04c.41-.78 1.42-1.7 2.93-1.7 3.13 0 3.71 2.06 3.71 4.74V21h-3.1v-6.02c0-1.44-.03-3.28-2-3.28-2 0-2.3 1.56-2.3 3.17V21h-3.1V8.6Z",
  },
  {
    label: "Instagram",
    href: "#",
    path: "M12 2c2.72 0 3.06.01 4.12.06 1.07.05 1.79.22 2.43.47.66.26 1.22.6 1.77 1.15.55.55.89 1.11 1.15 1.77.25.64.42 1.36.47 2.43.05 1.06.06 1.4.06 4.12s-.01 3.06-.06 4.12c-.05 1.07-.22 1.79-.47 2.43a4.9 4.9 0 0 1-1.15 1.77 4.9 4.9 0 0 1-1.77 1.15c-.64.25-1.36.42-2.43.47-1.06.05-1.4.06-4.12.06s-3.06-.01-4.12-.06c-1.07-.05-1.79-.22-2.43-.47a4.9 4.9 0 0 1-1.77-1.15 4.9 4.9 0 0 1-1.15-1.77c-.25-.64-.42-1.36-.47-2.43C2.01 15.06 2 14.72 2 12s.01-3.06.06-4.12c.05-1.07.22-1.79.47-2.43.26-.66.6-1.22 1.15-1.77.55-.55 1.11-.89 1.77-1.15.64-.25 1.36-.42 2.43-.47C8.94 2.01 9.28 2 12 2Zm0 1.8c-2.67 0-2.99.01-4.04.06-.98.04-1.5.21-1.86.35-.47.18-.8.4-1.15.75-.35.35-.57.68-.75 1.15-.14.36-.31.88-.35 1.86-.05 1.05-.06 1.37-.06 4.04s.01 2.99.06 4.04c.04.98.21 1.5.35 1.86.18.47.4.8.75 1.15.35.35.68.57 1.15.75.36.14.88.31 1.86.35 1.05.05 1.37.06 4.04.06s2.99-.01 4.04-.06c.98-.04 1.5-.21 1.86-.35.47-.18.8-.4 1.15-.75.35-.35.57-.68.75-1.15.14-.36.31-.88.35-1.86.05-1.05.06-1.37.06-4.04s-.01-2.99-.06-4.04c-.04-.98-.21-1.5-.35-1.86a3.1 3.1 0 0 0-.75-1.15 3.1 3.1 0 0 0-1.15-.75c-.36-.14-.88-.31-1.86-.35-1.05-.05-1.37-.06-4.04-.06Zm0 3.06a5.14 5.14 0 1 1 0 10.28 5.14 5.14 0 0 1 0-10.28Zm0 1.8a3.34 3.34 0 1 0 0 6.68 3.34 3.34 0 0 0 0-6.68Zm5.34-3.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z",
  },
  {
    label: "YouTube",
    href: "#",
    path: "M23.5 6.5a3 3 0 0 0-2.12-2.12C19.5 3.87 12 3.87 12 3.87s-7.5 0-9.38.51A3 3 0 0 0 .5 6.5 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.5 3 3 0 0 0 2.12 2.12c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3 3 0 0 0 2.12-2.12A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.5ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z",
  },
];

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B1220]">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={`${title}-${link.label}`}>
            <Link
              href={link.href}
              className="text-[12.5px] font-medium text-[#5B687B] transition-colors hover:text-[#1D4ED8]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StoreFooter() {
  return (
    <footer className="w-full bg-background">
      <div className="w-full overflow-hidden border-t border-[#E6EBF4] bg-[#FBFCFE]">
        <div className="mx-auto w-full max-w-[1120px] px-6 pt-12 sm:px-10 sm:pt-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-[2.1rem] font-semibold leading-[1.04] tracking-[-0.05em] text-[#0B1220] sm:text-[3.1rem]">
              Start your next trip connected.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-balance text-[13.5px] leading-6 text-[#5B687B] sm:text-[14px]">
              Join thousands of travellers who land online, skip roaming fees, and stay reachable
              with Hallo.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0B1220] px-5 text-[13px] font-semibold text-white transition-transform hover:bg-[#172236] active:scale-[0.98]"
              >
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/esims"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#DCE4F0] bg-white px-5 text-[13px] font-semibold text-[#0B1220] transition-colors hover:bg-[#F1F5FB] active:scale-[0.98]"
              >
                Browse eSIMs
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-9 border-t border-[#E6EBF4] pt-10 md:grid-cols-[1.5fr_repeat(4,minmax(0,0.62fr))] md:gap-8">
            <div className="max-w-[280px]">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#1D4ED8] text-white shadow-[0_4px_14px_rgba(37,99,235,0.32)]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M7 18V6l10 12V6"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-[17px] font-semibold tracking-[-0.03em] text-[#0B1220]">
                  {APP_NAME}
                </span>
              </Link>
              <p className="mt-4 text-[12.5px] leading-relaxed text-[#5B687B]">
                The Nigeria-first marketplace for travel eSIMs, private virtual numbers, and a calm
                inbox for every code.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-[10.5px] font-medium text-[#5B687B]">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E6EBF4] px-2 py-1">
                  <Globe2 className="h-3 w-3 text-[#1D4ED8]" />
                  Naira pricing
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E6EBF4] px-2 py-1">
                  <ShieldCheck className="h-3 w-3 text-[#1D4ED8]" />
                  Instant delivery
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E6EBF4] px-2 py-1">
                  <Sparkles className="h-3 w-3 text-[#F04E2F]" />
                  Private inbox
                </span>
              </div>
              <div className="mt-5 flex items-center gap-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6EBF4] bg-white text-[#5B687B] transition-colors hover:border-[#C7D6F8] hover:bg-[#EEF3FB] hover:text-[#1D4ED8]"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d={social.path} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            <FooterColumn title="Product" links={productLinks} />
            <FooterColumn title="Company" links={companyLinks} />
            <FooterColumn title="Destinations" links={destinationLinks} />
            <FooterColumn title="Support" links={supportLinks} />
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-[#E6EBF4] py-5 text-[11px] text-[#7A8699] sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 {APP_NAME}. All rights reserved.</p>
            <p className="inline-flex items-center gap-1">
              Made with
              <span className="text-[#F04E2F]">♥</span>
              in Lagos
            </p>
          </div>
        </div>

        <div className="relative h-[180px] w-full sm:h-[230px]" aria-hidden="true">
          <svg
            viewBox="0 0 1120 260"
            preserveAspectRatio="xMidYMax slice"
            className="h-full w-full"
            fill="none"
          >
            <defs>
              <linearGradient id="ftr-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F4F8FF" />
                <stop offset="52%" stopColor="#FFF1E6" />
                <stop offset="100%" stopColor="#FFE1CA" />
              </linearGradient>
              <radialGradient id="ftr-sun" cx="50%" cy="42%" r="58%">
                <stop offset="0%" stopColor="#FFE3B8" />
                <stop offset="55%" stopColor="#FFAE72" />
                <stop offset="100%" stopColor="#FF6B4A" />
              </radialGradient>
              <linearGradient id="ftr-water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#BFD0F5" />
                <stop offset="55%" stopColor="#C9B9E8" />
                <stop offset="100%" stopColor="#F3D9E2" />
              </linearGradient>
              <linearGradient id="ftr-pier" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F7E8D8" />
                <stop offset="100%" stopColor="#E5C8AC" />
              </linearGradient>
            </defs>

            <rect width="1120" height="260" fill="url(#ftr-sky)" />
            <circle cx="560" cy="150" r="126" fill="#FFB27A" opacity="0.26" />
            <circle cx="560" cy="150" r="78" fill="url(#ftr-sun)" />

            <path
              d="M0 178 L120 126 L214 156 L320 104 L430 158 L540 122 L650 160 L770 108 L880 154 L1000 116 L1120 156 L1120 260 L0 260 Z"
              fill="#C9D6F4"
              opacity="0.85"
            />
            <rect y="176" width="1120" height="84" fill="url(#ftr-water)" />

            <g fill="#5B6EA9">
              <rect x="452" y="150" width="16" height="30" />
              <rect x="472" y="132" width="22" height="48" />
              <rect x="498" y="158" width="14" height="22" />
              <rect x="516" y="120" width="26" height="60" />
              <rect x="546" y="142" width="18" height="38" />
              <rect x="568" y="112" width="24" height="68" />
              <rect x="596" y="150" width="16" height="30" />
              <rect x="616" y="134" width="22" height="46" />
              <rect x="642" y="160" width="14" height="20" />
              <rect x="660" y="146" width="20" height="34" />
              <rect x="579" y="94" width="4" height="18" />
            </g>

            <g stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round">
              <line x1="472" y1="206" x2="648" y2="206" />
              <line x1="510" y1="220" x2="612" y2="220" />
              <line x1="440" y1="234" x2="680" y2="234" />
            </g>

            <path d="M0 192 L150 158 L260 182 L380 150 L520 190 L640 156 L780 192 L900 160 L1040 188 L1120 168 L1120 260 L0 260 Z" fill="#A9BDE8" opacity="0.9" />

            <path d="M548 190 L572 190 L768 260 L352 260 Z" fill="url(#ftr-pier)" />
            <path d="M548 190 L352 260" stroke="#D9BE9F" strokeWidth="2" />
            <path d="M572 190 L768 260" stroke="#D9BE9F" strokeWidth="2" />

            <g fill="#33406B">
              <circle cx="520" cy="226" r="4" />
              <rect x="516.5" y="230" width="7" height="14" rx="3" />
              <circle cx="585" cy="214" r="3.5" />
              <rect x="581.5" y="217.5" width="7" height="13" rx="3" />
              <circle cx="640" cy="236" r="4.5" />
              <rect x="636" y="240" width="8" height="16" rx="4" />
              <circle cx="470" cy="244" r="5" />
              <rect x="465" y="249" width="10" height="11" rx="5" />
            </g>
          </svg>
        </div>
      </div>
    </footer>
  );
}
