// Redis REST endpoint supporting EVAL (e.g. Upstash). A global budget avoids trusting spoofable client IP headers.
export async function reserveAdminAttempt(url?: string, token?: string, send: typeof fetch = fetch): Promise<"allow" | "limited" | "unavailable"> {
  if (!url || !token) return "unavailable";
  try {
    if (new URL(url).protocol !== "https:") return "unavailable";
    const script = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n";
    const response = await send(url, {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", script, "1", "devops-atlas:admin:failed-auth"]),
      signal: AbortSignal.timeout(2000),
      cache: "no-store",
      redirect: "error",
    });
    if (!response.ok) return "unavailable";
    const data = await response.json();
    if (!Number.isSafeInteger(data.result) || data.result < 1) return "unavailable";
    return data.result > 10 ? "limited" : "allow";
  } catch {
    return "unavailable";
  }
}
