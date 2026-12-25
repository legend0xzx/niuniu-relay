const ALLOW = new Set([
  "nn.123xiangshang.com:35620",
  "82.156.24.206:12345",
  "91.110.167.179:6100",
  "91.110.167.179:856",
  "116.211.150.40:856",
  "116.211.150.40:5231",
  "91.110.167.178:199",
  "192.144.141.22",
  "192.144.141.22:80",
]);
const TOKEN = "915be7c391339a73";

export default async function handler(req, res) {
  const u = new URL(req.url, "https://relay.local");
  if (!u.searchParams.get("url")) { res.status(200).send("ok"); return; }
  if (u.searchParams.get("k") !== TOKEN) { res.status(403).send("forbidden"); return; }
  let t;
  try { t = new URL(u.searchParams.get("url")); } catch { res.status(400).send("bad url"); return; }
  const hostport = t.port ? t.hostname + ":" + t.port : t.hostname;
  if (!ALLOW.has(hostport)) { res.status(403).send("host not allowed"); return; }
  const ua = t.hostname === "nn.123xiangshang.com" ? "okhttp/4.9.3" : "Mozilla/5.0";
  try {
    const r = await fetch(t.toString(), { headers: { "User-Agent": ua }, redirect: "follow" });
    const body = await r.text();
    res.setHeader("content-type", "text/plain; charset=utf-8");
    res.setHeader("access-control-allow-origin", "*");
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).send("upstream error: " + (e && e.message ? e.message : "unknown"));
  }
}
