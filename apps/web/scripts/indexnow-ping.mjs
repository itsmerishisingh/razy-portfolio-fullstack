/**
 * IndexNow ping: tells Bing, Yandex, Ecosia, Brave, DuckDuckGo (via Bing)
 * and other IndexNow engines that pages changed, so they re-crawl fast.
 * Run after every deploy:  npm run indexnow
 * Key file must stay live at https://www.razy.dpdns.org/<key>.txt
 */
const HOST = "www.razy.dpdns.org";
const KEY = "6ecb7e0f9c22c0ddbe42d6939e0ea694";

const sitemapRes = await fetch(`https://${HOST}/sitemap.xml`);
if (!sitemapRes.ok) throw new Error(`sitemap fetch failed: ${sitemapRes.status}`);
const xml = await sitemapRes.text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`IndexNow: ${urlList.length} URLs from sitemap`);

let res;
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: `https://${HOST}/${KEY}.txt`,
        urlList,
      }),
    });
    break;
  } catch (err) {
    console.log(`IndexNow attempt ${attempt} failed (${err.cause?.code || err.message}), retrying…`);
    if (attempt === 3) throw err;
  }
}
console.log(`IndexNow response: ${res.status} ${res.statusText}`);
// 200 = accepted, 202 = accepted, key validation pending. Both are success.
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
console.log("IndexNow ping OK — Bing/Yandex/Ecosia/Brave notified.");
