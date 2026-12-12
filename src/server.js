import ord from "./ord/app.js";
import reinli from "./reinli/app.js";
import ferniss from "./ferniss/app.js";
import dilettant from "./dilettant/app.js";

const _PRODUCTION = (process.env.ENVIRONMENT ?? "").trim() === "production";
const _PORT = process.env.PORT || "3000";

const apps = Object.create(null);
if (_PRODUCTION) {
  apps["dagsord.no"] = ord;
  apps["www.dagsord.no"] = ord;
  apps["dilettant.no"] = dilettant;
  apps["www.dilettant.no"] = dilettant;
  apps["ferniss.no"] = ferniss;
  apps["www.ferniss.no"] = ferniss;
  apps["reinli.dilettant.no"] = reinli;
  apps["reinlidigital.no"] = reinli;
  apps["www.reinlidigital.no"] = reinli;
} else {
  apps["dagsord.localhost"] = ord;
  apps["dilettant.localhost"] = dilettant;
  apps["ferniss.localhost"] = ferniss;
  apps["reinli.localhost"] = reinli;
}

Bun.serve({
  port: _PORT,
  async fetch(request) {
    let hostname = (request.headers.get("host") || "").split(":")[0].toLowerCase();

    if (hostname === "snublejus.no" || hostname.endsWith(".snublejus.no")) {
      const url = new URL(request.url);
      url.hostname = hostname.replace(/snublejus\.no$/, "snublejuice.no");
      return new Response(null, {
        status: 308,
        headers: { Location: url.toString() },
      });
    }

    const app = Object.hasOwn(apps, hostname) ? apps[hostname] : undefined;
    if (!app) return new Response("No vhost match", { status: 404 });

    const response = await app(request);
    if (!response.headers.has("X-Content-Type-Options")) response.headers.set("X-Content-Type-Options", "nosniff");
    if (!response.headers.has("X-Frame-Options")) response.headers.set("X-Frame-Options", "DENY");
    if (!response.headers.has("Referrer-Policy")) response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    if (_PRODUCTION && !response.headers.has("Strict-Transport-Security")) {
      response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    return response;
  },
});

console.log(`Server running at http://localhost:${_PORT}`);
if (!_PRODUCTION) {
  console.log(`http://dagsord.localhost:${_PORT}`);
  console.log(`http://dilettant.localhost:${_PORT}`);
  console.log(`http://ferniss.localhost:${_PORT}`);
  console.log(`http://reinli.localhost:${_PORT}`);
}
