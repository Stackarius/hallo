"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Inbox as InboxIcon,
  MessageSquare,
  PhoneIncoming,
  PhoneMissed,
  Radio,
} from "lucide-react";
import type { InboxCall, InboxData, InboxMessage } from "@/lib/mock/inbox";

type Tab = "all" | "sms" | "calls";

function timeAgo(iso: string, now: number) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(iso));
}

function sendersInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?";
}

function MessageCard({
  message,
  now,
  copied,
  onCopy,
}: {
  message: InboxMessage;
  now: number | null;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <article className="rounded-[18px] border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[13px] font-bold text-accent">
          {sendersInitial(message.sender)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold text-foreground">{message.sender}</p>
          <p className="text-[11px] text-subtle">
            {now ? timeAgo(message.receivedAt, now) : "SMS received"}
          </p>
        </div>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <MessageSquare className="h-3.5 w-3.5" />
        </span>
      </div>

      <p className="mt-3 text-[13px] leading-5 text-muted-foreground">{message.body}</p>

      {message.otpCode ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-[14px] border border-accent-line bg-accent-soft px-4 py-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7FA096]">Verification code</p>
            <p className="mt-1 text-[22px] font-semibold tracking-[0.28em] text-foreground">{message.otpCode}</p>
          </div>
          <button
            type="button"
            onClick={onCopy}
            aria-label="Copy code"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-accent-line bg-surface px-2.5 py-2 text-[12px] font-semibold text-accent transition-colors hover:bg-muted"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      ) : null}
    </article>
  );
}

function CallCard({ call, now }: { call: InboxCall; now: number | null }) {
  const missed = call.status === "missed";
  return (
    <article className="flex items-center gap-3 rounded-[18px] border border-border bg-surface p-4">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          missed ? "bg-[#2A1714] text-danger" : "bg-accent-soft text-accent"
        }`}
      >
        {missed ? <PhoneMissed className="h-4 w-4" /> : <PhoneIncoming className="h-4 w-4" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-foreground">
          {missed ? "Missed call" : "Incoming call"}
        </p>
        <p className="text-[11px] text-subtle">
          {call.caller} · {now ? timeAgo(call.occurredAt, now) : "Call event"}
        </p>
      </div>
      <span className="text-[11px] font-medium text-muted-foreground">
        {call.durationSeconds > 0 ? `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s` : "No answer"}
      </span>
    </article>
  );
}

export function InboxFeed({ initialData }: { initialData: InboxData }) {
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState<Tab>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const clock = setInterval(tick, 60_000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const res = await fetch("/api/account/inbox", { cache: "no-store" });
        if (!res.ok) return;
        const next = (await res.json()) as InboxData;
        if (next && Array.isArray(next.messages) && Array.isArray(next.calls)) {
          setData(next);
        }
      } catch {
        // keep last known data
      }
    }, 20_000);
    return () => clearInterval(poll);
  }, []);

  async function copyCode(message: InboxMessage) {
    if (!message.otpCode) return;
    try {
      await navigator.clipboard.writeText(message.otpCode);
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // clipboard may be unavailable
    }
  }

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "all", label: "All", count: data.messages.length + data.calls.length },
    { id: "sms", label: "SMS", count: data.messages.length },
    { id: "calls", label: "Calls", count: data.calls.length },
  ];

  const showMessages = tab === "all" || tab === "sms";
  const showCalls = tab === "all" || tab === "calls";
  const isEmpty =
    (showMessages ? data.messages.length : 0) + (showCalls ? data.calls.length : 0) === 0;

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Inbox</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent">
            <Radio className="h-3 w-3" />
            Live
          </span>
        </div>
        {data.demo ? (
          <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
            Demo
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex items-center gap-1.5 rounded-full border border-border bg-surface p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-semibold transition-colors ${
              tab === t.id ? "bg-accent text-[#04120D]" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
            <span className={tab === t.id ? "text-[#04120D]/70" : "text-subtle"}>{t.count}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-2.5">
        {showMessages
          ? data.messages.map((m) => (
              <MessageCard
                key={m.id}
                message={m}
                now={now}
                copied={copiedId === m.id}
                onCopy={() => copyCode(m)}
              />
            ))
          : null}
        {showCalls ? data.calls.map((c) => <CallCard key={c.id} call={c} now={now} />) : null}

        {isEmpty ? (
          <div className="rounded-[18px] border border-dashed border-border-strong bg-surface px-6 py-10 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <InboxIcon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-[13.5px] font-medium text-foreground">No messages yet</p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Incoming SMS and calls for this number will appear here.
            </p>
          </div>
        ) : null}
      </div>

      <p className="mt-3 text-[11px] leading-5 text-subtle">
        Some services block virtual or temporary numbers, so not every code is guaranteed to arrive.
        Message content is private to the number owner.
      </p>
    </section>
  );
}
