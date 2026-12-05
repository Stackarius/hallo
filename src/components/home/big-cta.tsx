import Link from "next/link";
import { ArrowRight, Check, Globe2, Phone, Sparkles, Wifi } from "lucide-react";

export function BigCta() {
  return (
    <section className="container-page pt-10 sm:pt-16">
      <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,#0A1224_0%,#0B1A38_52%,#101E44_100%)] px-6 py-10 text-white shadow-[0_28px_70px_rgba(9,18,38,0.4)] sm:px-10 sm:py-14">
        <div
          className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.4),transparent)] blur-2xl"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-28 right-1/3 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(255,107,74,0.32),transparent)] blur-2xl"
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 900 520"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-40 430 C 180 300, 250 150, 470 120 S 820 210, 960 40"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.2"
          />
          <path
            d="M-20 60 C 160 120, 240 250, 420 300 S 720 340, 940 470"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1.2"
          />
          <path
            d="M120 540 C 320 420, 360 300, 560 260 S 820 280, 980 170"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/75">
              <Sparkles className="h-3.5 w-3.5 text-[#FF8A6B]" />
              Connecting your next destination
            </span>
            <h2 className="mt-4 max-w-[480px] text-balance text-[2rem] font-semibold leading-[1.03] tracking-[-0.045em] sm:text-[2.9rem]">
              Take your connectivity to the next level today.
            </h2>
            <p className="mt-4 max-w-[430px] text-[13.5px] leading-6 text-white/65">
              Hallo gives your team the tools to land online, stay reachable, and verify accounts
              from anywhere. Real-time eSIM delivery, private numbers, and one calm dashboard for it
              all.
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/esims"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#FF7A4A_0%,#F04E2F_100%)] px-5 text-[13px] font-semibold text-white shadow-[0_12px_28px_rgba(240,78,47,0.35)] transition-transform active:scale-[0.98]"
              >
                Browse eSIMs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/numbers"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 active:scale-[0.98]"
              >
                Get a number
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-white/55">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#7FB0FF]" />
                Instant delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#7FB0FF]" />
                Naira pricing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#7FB0FF]" />
                Private inbox
              </span>
            </div>
          </div>

          <div className="relative h-[300px] sm:h-[330px]" aria-hidden="true">
            <div className="absolute right-1 top-2 w-[230px] rotate-[8deg] rounded-2xl bg-[linear-gradient(135deg,#FF9A5B_0%,#F0502F_46%,#C81E1E_100%)] p-4 text-white shadow-[0_30px_70px_rgba(200,30,30,0.45)] sm:w-[250px]">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/80">
                  Hallo eSIM
                </span>
                <span className="flex items-center gap-1 text-[8px] font-semibold text-white/80">
                  <Wifi className="h-3 w-3" />
                  5G
                </span>
              </div>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-9 w-7 items-center justify-center rounded-[4px] bg-[linear-gradient(135deg,#FFE7A3,#F2B53C)]">
                  <span className="h-3 w-4 rounded-[2px] border border-[#B8860B]/60" />
                </span>
                <p className="text-[20px] font-semibold tracking-[-0.02em]">$3,946</p>
              </div>
              <div className="mt-5 flex items-end justify-between">
                <p className="text-[11px] font-medium tracking-[0.16em] text-white/85">
                  5 GB · 30 DAYS
                </p>
                <p className="text-[10px] font-semibold text-white/70">09/26</p>
              </div>
            </div>

            <div className="absolute bottom-3 left-1 w-[230px] rotate-[-6deg] rounded-2xl bg-[linear-gradient(135deg,#60A5FA_0%,#2563EB_50%,#172554_100%)] p-4 text-white shadow-[0_30px_70px_rgba(37,99,235,0.5)] sm:w-[250px]">
              <div className="flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                  <Globe2 className="h-4 w-4" />
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/80">
                  Data left
                </span>
              </div>
              <p className="mt-4 text-[22px] font-semibold tracking-[-0.02em]">4.8 GB</p>
              <div className="mt-3 flex items-end justify-between">
                <p className="text-[10px] font-medium tracking-[0.14em] text-white/80">
                  UNITED STATES
                </p>
                <p className="text-[10px] font-semibold text-white/70">12/26</p>
              </div>
            </div>

            <div className="absolute right-0 top-1 rounded-xl bg-white px-3 py-2 text-[#0B1220] shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:right-2">
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#7A8699]">
                Coverage
              </p>
              <p className="mt-0.5 text-[14px] font-semibold text-[#1D4ED8]">+58%</p>
            </div>

            <div className="absolute bottom-16 right-0 inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[#0B1220] shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:right-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8EEFC] text-[#1D4ED8]">
                <Phone className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#7A8699]">
                  New number
                </p>
                <p className="text-[11px] font-semibold">+1 (555) 018-2240</p>
              </div>
            </div>

            <div className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-2.5 py-1.5 text-[10px] font-medium text-white/75 backdrop-blur-sm">
              <Globe2 className="h-3 w-3 text-[#7FB0FF]" />
              190+ destinations
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
