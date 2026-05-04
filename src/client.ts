const BASE_URL = "https://api.brewfather.app/v2";

export class BrewfatherClient {
  private authHeader: string;

  constructor(userId: string, apiKey: string) {
    this.authHeader =
      "Basic " + Buffer.from(`${userId}:${apiKey}`).toString("base64");
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${BASE_URL}${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== "") url.searchParams.set(k, v);
      }
    }

    const res = await fetch(url.toString(), {
      headers: { Authorization: this.authHeader },
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Brewfather API error ${res.status}: ${text}`);
    }

    return res.json() as Promise<T>;
  }

  async patch<T>(path: string, body: Record<string, unknown>): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: "PATCH",
      headers: {
        Authorization: this.authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Brewfather API error ${res.status}: ${text}`);
    }

    return res.json() as Promise<T>;
  }
}
