export type FetchLike = typeof fetch;
export class ZernioError extends Error { constructor(message: string, public status?: number, public code?: string) { super(message); } }
export class ZernioClient {
  constructor(private apiKey = process.env.ZERNIO_API_KEY, private fetchImpl: FetchLike = fetch, private baseUrl = "https://zernio.com/api") {}
  private async request(path: string, init: RequestInit = {}, retryRead = false): Promise<unknown> {
    if (!this.apiKey) throw new ZernioError("ZERNIO_API_KEY is not configured");
    let lastError: unknown;
    for (let attempt = 0; attempt < (retryRead ? 3 : 1); attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const res = await this.fetchImpl(`${this.baseUrl}${path}`, { ...init, signal: controller.signal, headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json", ...(init.headers || {}) } });
        clearTimeout(timer);
        if (res.ok) return res.json();
        const retryAfter = Number(res.headers.get("Retry-After") || 0);
        if (retryRead && (res.status === 429 || res.status >= 500) && attempt < 2) { await new Promise((r) => setTimeout(r, Math.min(retryAfter * 1000 || 500 * (attempt + 1), 5000))); continue; }
        let code: string | undefined;
        try { code = (await res.clone().json())?.code; } catch {}
        throw new ZernioError(`Zernio request failed with status ${res.status}`, res.status, code);
      } catch (error) { clearTimeout(timer); lastError = error; if (!retryRead || attempt === 2) throw error; }
    }
    throw lastError;
  }
  listAccounts() { return this.request("/v1/accounts", { method: "GET" }, true); }
  mailboxConnectUrl(profileId: string, redirectUrl?: string) {
    const q = new URLSearchParams({ profileId }); if (redirectUrl) q.set("redirect_url", redirectUrl);
    return this.request(`/v1/connect/email?${q}`, { method: "GET" }, true);
  }
  listMessages(accountId: string, limit = 50) { return this.request(`/v1/email/messages?accountId=${encodeURIComponent(accountId)}&limit=${limit}`, { method: "GET" }, true); }
  sendEmail(input: { accountId: string; to: string; subject: string; text: string }) {
    return this.request("/v1/email/messages", { method: "POST", body: JSON.stringify({ accountId: input.accountId, to: [{ email: input.to }], subject: input.subject, text: input.text }) }, false);
  }
  replyEmail(messageId: string, input: { accountId: string; to: string; text: string }) {
    return this.request(`/v1/email/messages/${encodeURIComponent(messageId)}/reply`, { method: "POST", body: JSON.stringify({ accountId: input.accountId, to: [{ email: input.to }], subject: "Re:", text: input.text, mode: "reply" }) }, false);
  }
}
export const zernioVerifiedEndpoints = [
  "GET /v1/accounts",
  "GET /v1/connect/email?profileId=... returns hosted mailbox connect link",
  "GET /v1/email/messages?accountId=...",
  "POST /v1/email/messages with accountId, to[{email}], subject, text",
  "POST /v1/email/messages/{messageId}/reply",
];
