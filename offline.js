import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { relative, sep } from "node:path";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== "sw.js")
  .map(
    (f) =>
      "./" +
      [...relative("dist", f.parentPath).split(sep), f.name]
        .filter(Boolean)
        .join("/"),
  )
  .sort();
const hash = createHash("sha256").update(readFileSync("offline.js"));
for (const f of files) hash.update(f).update(readFileSync("dist/" + f));
const fingerprints = files.map((f) =>
  createHash("sha256")
    .update(readFileSync("dist/" + f))
    .digest("hex"),
);
writeFileSync(
  "dist/sw.js",
  `
const scope = self.registration.scope;
const prefix = "atlas:" + scope + ":";
const cache = prefix + "${hash.digest("hex").slice(0, 16)}";
const files = new Set(${JSON.stringify(files)}.map(path=>new URL(path,scope).href));
const shell = new URL("index.html", scope).href;

self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const expected=${JSON.stringify(fingerprints)};
    const store=await caches.open(cache);
    try{
      // Reject redirected sign-in forms, HTML fallbacks and partial deployments.
      const entries=await Promise.all([...files].map(async(url,i)=>{
        const response=await fetch(url,{cache:"reload",redirect:"error"});
        if(!response.ok)throw Error("Asset "+response.status);
        const bytes=await response.clone().arrayBuffer();
        const digest=await crypto.subtle.digest("SHA-256",bytes);
        const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
        if(hex!==expected[i])throw Error("Asset digest mismatch");
        return [url,response];
      }));
      await Promise.all(entries.map(([url,response])=>store.put(url,response)));
    }catch(error){
      await caches.delete(cache);
      throw error;
    }
  })());
});
self.addEventListener("message",event=>{
  if(event.data!=="atlas-cache-check"||!event.ports[0])return;
  event.waitUntil((async()=>{
    const entries=await (await caches.open(cache)).keys();
    const urls=new Set(entries.map(r=>r.url));
    event.ports[0].postMessage([...files].every(url=>urls.has(url)));
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const k of await caches.keys()){
      if(k.startsWith(prefix)&&k!==cache)await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  url.search="";
  url.hash="";
  const key=url.href===scope?shell:url.href;
  if(!files.has(key))return;
  // Only immutable, bundled, same-origin assets are shared across Origin header variants.
  event.respondWith(caches.open(cache).then(async store=>
    (await store.match(key,{ignoreVary:true})) || fetch(event.request)
  ));
});
`,
);
