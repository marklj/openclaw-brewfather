import type { OpenClawConfig } from "openclaw/plugin-sdk/plugin-entry";

function resolveSecret(
  configured: unknown,
  envVar: string
): string | undefined {
  if (typeof configured === "string" && configured.trim()) return configured.trim();
  if (typeof configured === "object" && configured !== null) {
    const val = (configured as Record<string, unknown>).value;
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return process.env[envVar]?.trim() || undefined;
}

export function resolveCredentials(cfg?: OpenClawConfig): {
  userId: string;
  apiKey: string;
} | null {
  const auth = (cfg as Record<string, unknown> | undefined)
    ?.plugins as Record<string, unknown> | undefined;

  const pluginCfg = (auth?.entries as Record<string, unknown> | undefined)
    ?.brewfather as Record<string, unknown> | undefined;

  const authCfg = (pluginCfg?.config as Record<string, unknown> | undefined)
    ?.auth as Record<string, unknown> | undefined;

  const userId = resolveSecret(authCfg?.userId, "BREWFATHER_USER_ID");
  const apiKey = resolveSecret(authCfg?.apiKey, "BREWFATHER_API_KEY");

  if (!userId || !apiKey) return null;
  return { userId, apiKey };
}
