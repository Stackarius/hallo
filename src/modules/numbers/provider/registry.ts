import "server-only";
import { env } from "@/lib/env/server";
import { NotConfiguredNumberProvider } from "./not-configured";
import { SandboxNumberProvider } from "./sandbox";
import type { NumberProvider } from "./types";

export type NumberProviderMode = "sandbox" | "live" | "unconfigured";

let cached: NumberProvider | null = null;
let override: NumberProvider | null = null;

export function resolveProviderMode(): NumberProviderMode {
  const configured = env.NUMBER_PROVIDER;
  if (configured === "sandbox") return "sandbox";
  if (configured === "live")
    return env.NUMBER_PROVIDER_BASE_URL && env.NUMBER_PROVIDER_API_KEY ? "live" : "unconfigured";
  if (configured === "not_configured") return "unconfigured";
  return env.NODE_ENV === "production" ? "unconfigured" : "sandbox";
}

export function getNumberProvider(): NumberProvider {
  if (override) return override;
  if (cached) return cached;

  const mode = resolveProviderMode();
  if (mode === "sandbox") {
    cached = new SandboxNumberProvider();
  } else {
    cached = new NotConfiguredNumberProvider();
  }
  return cached;
}

export function setNumberProviderForTests(provider: NumberProvider | null) {
  override = provider;
}

export function getNumberProviderMode(): NumberProviderMode {
  return getNumberProvider().mode;
}

export function resetNumberProviderCache() {
  cached = null;
  override = null;
}
