import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Globe2,
  Signal,
  Sparkles,
} from "lucide-react";

const bars = [
  { h: 42, tone: "bg-[#FDE3D8]" },
  { h: 66, tone: "bg-[#FFB59B]" },
  { h: 54, tone: "bg-[#FDE3D8]" },
  { h: 92, tone: "bg-[#FF6B4A]" },
  { h: 74, tone: "bg-[#FFB59B]" },
  { h: 58, tone: "bg-[#FDE3D8]" },
];

export function WhyHallo() {
  return (
    <section id="features" className="scroll-mt-24 border-y border-border bg-white">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-lg bg-accent-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
              <Sparkles className="h-3 w-3" />
              Why Hallo
            </span>
            <h2 className="mt-3 text-balance text-[2rem] font-semibold leading-[1.02] tracking-[-0.05em] text-foreground sm:text-[2.9rem]">
              Why modern teams
              <br className="hidden sm:block" /> use Hallo
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-7 text-muted-foreground lg:justify-self-end">
            Hallo combines travel eSIMs, private virtual numbers, and a private inbox in one clean
            dashboard. Companies and creators pick Hallo to stay reachable in real time, in every
            market they land in.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:gap-4 lg:grid-cols-2">
          {/* Big intelligence card */}
          <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[28px] border border-[#DCE6F5] bg-[linear-gradient(160deg,#F5F9FF_0%,#E6EFFC_100%)] p-6 sm:min-h-[440px] sm:p-7">
            <svg
              className="pointer-events-none absolute inset-x-0 top-6 h-52 w-full"
              viewBox="0 0 480 200"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="why-line" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="55%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#FF6B4A" />
                </linearGradient>
                <linearGradient id="why-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M-10 176 C 70 168, 96 140, 150 132 S 232 112, 276 84 S 372 42, 500 16"
                fill="none"
                stroke="url(#why-line)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M-10 176 C 70 168, 96 140, 150 132 S 232 112, 276 84 S 372 42, 500 16 L 500 210 L -10 210 Z"
                fill="url(#why-fill)"
              />
            </svg>

            <div className="relative inline-flex w-fit items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-[#334155] shadow-[0_1px_2px_rgba(11,18,32,0.06)] backdrop-blur-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0B1220] text-white">
                <Activity className="h-3 w-3" />
              </span>
              Connectivity intelligence
            </div>

            <div className="pointer-events-none absolute -right-10 top-10 h-[260px] w-[260px] sm:top-14">
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_34%_26%,#BFDBFE_0%,#60A5FA_32%,#2563EB_62%,#1E3A8A_88%)] shadow-[0_30px_80px_rgba(37,99,235,0.32)]" />
              <div className="absolute inset-[10%] rounded-full border border-white/25" />
              <div className="absolute inset-[26%] rounded-full border border-white/20" />
              <div className="absolute inset-[42%] rounded-full border border-white/15" />
              <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_62%_16%,rgba(255,255,255,0.45),transparent_42%)]" />
            </div>

            <div className="pointer-events-none absolute right-5 top-[112px] w-[172px] rotate-3 rounded-2xl border border-white/80 bg-white/95 p-3.5 shadow-[0_18px_40px_rgba(11,18,32,0.18)] sm:right-8 sm:top-[132px]">
              <div className="flex items-center justify-between">
                <span className="text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#7A8699]">
                  Your eSIM
                </span>
                <span className="rounded-md bg-[#E8EEFC] px-1.5 py-0.5 text-[8px] font-semibold text-accent">
                  Active
                </span>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="text-lg" aria-hidden="true">
                  🇺🇸
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-[#0B1220]">United States</p>
                  <p className="text-[9.5px] text-[#7A8699]">5 GB · 30 days</p>
                </div>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-[#EDF1F7]">
                <div className="h-1.5 w-[68%] rounded-full bg-[linear-gradient(90deg,#2563EB,#FF6B4A)]" />
              </div>
            </div>

            <div className="relative mt-auto pt-24">
              <p className="text-[3.6rem] font-semibold leading-none tracking-[-0.06em] text-[#0B1220] sm:text-[4.4rem]">
                $42K
              </p>
              <p className="mt-2 max-w-[240px] text-[12px] leading-5 text-[#5B687B]">
                Average roaming fees saved by teams after switching to Hallo.
              </p>
            </div>
          </div>

          {/* Right column */}
          <div className="grid gap-3 sm:gap-4">
            <div className="relative overflow-hidden rounded-[24px] border border-border bg-white p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                    Live coverage forecasting
                  </h3>
                  <p className="mt-1.5 max-w-[300px] text-[12px] leading-5 text-muted-foreground">
                    Hallo doesn&apos;t just show you where you can go. It reveals which destinations
                    are trending and where teams are heading next.
                  </p>
                </div>
                <BarChart3 className="h-4 w-4 shrink-0 text-[#FF6B4A]" />
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="inline-flex h-9 items-center rounded-lg bg-[#0B1220] px-3.5 text-[11.5px] font-semibold text-white">
                  Learn more
                </span>
                <div className="flex items-end gap-1.5" aria-hidden="true">
                  {bars.map((bar, index) => (
                    <span
                      key={index}
                      className={`w-4 rounded-md ${bar.tone}`}
                      style={{ height: `${bar.h * 0.42}px` }}
                    />
                  ))}
                </div>
              </div>

              <div className="pointer-events-none absolute right-4 top-14 hidden rounded-lg border border-border bg-white px-2 py-1 text-[9px] font-semibold text-[#0B1220] shadow-[0_6px_16px_rgba(11,18,32,0.12)] sm:block">
                +1.4x
              </div>
              <div className="pointer-events-none absolute right-16 top-9 hidden rounded-lg bg-[#FF6B4A] px-2 py-1 text-[9px] font-semibold text-white shadow-[0_6px_16px_rgba(240,78,47,0.3)] sm:block">
                8.4x
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(155deg,#3B82F6_0%,#1D4ED8_56%,#172554_100%)] p-5 text-white">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/20">
                    <Signal className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[12px] font-semibold">Results-driven</span>
                </div>
                <p className="mt-3 text-[11.5px] leading-5 text-white/80">
                  Hallo removes roaming surprises and keeps every trip online from touchdown.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white/15 px-2.5 py-2">
                    <p className="text-[15px] font-semibold leading-none">99.9%</p>
                    <p className="mt-1 text-[9px] text-white/70">delivery</p>
                  </div>
                  <div className="rounded-xl bg-white/15 px-2.5 py-2">
                    <p className="text-[15px] font-semibold leading-none">190+</p>
                    <p className="mt-1 text-[9px] text-white/70">destinations</p>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[24px] bg-[#0B1220] p-5 text-white">
                <div
                  className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(255,107,74,0.55),transparent)] blur-xl"
                  aria-hidden="true"
                />
                <div className="relative flex items-center gap-2 text-[11px] font-semibold text-white/70">
                  <Globe2 className="h-3.5 w-3.5 text-[#FF8A6B]" />
                  Scan. Install. Go.
                </div>
                <div className="relative mt-6 rotate-[-6deg] rounded-2xl bg-[linear-gradient(135deg,#FF8A5B_0%,#F04E2F_48%,#C81E1E_100%)] p-3.5 shadow-[0_18px_40px_rgba(200,30,30,0.4)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/80">
                      Hallo eSIM
                    </span>
                    <span className="h-4 w-6 rounded-[3px] bg-[linear-gradient(135deg,#FFE08A,#F6B73C)]" />
                  </div>
                  <p className="mt-4 text-[15px] font-semibold tracking-[-0.02em]">5 GB · 30 days</p>
                  <p className="mt-0.5 text-[9px] text-white/70">Active · United States</p>
                </div>
                <div className="relative mt-4 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[9px] font-medium text-white/70">
                  <ArrowUpRight className="h-2.5 w-2.5" />
                  Ready in seconds
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
