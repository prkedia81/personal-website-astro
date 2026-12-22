// Run after a deploy goes live: tells Bing and other IndexNow engines every URL in the sitemap changed.
const host = "prannaykedia.com";
const key = "d4e2b3b2e3db072bea9c741c57bda8e3"; // must match public/<key>.txt

const sitemap = await (await fetch(`https://${host}/sitemap-0.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) throw new Error("No URLs found in the sitemap");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok) process.exit(1);
