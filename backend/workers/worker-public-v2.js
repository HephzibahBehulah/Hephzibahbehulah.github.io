import {Buffer} from 'node:buffer';
import legacy from "./worker-v2.js";
import publicSI from "../../platform/public-ai.mjs";

const LEGACY_PRIVATE_PAGES = new Set(["/portfolio.html", "/resources.html"]);
const PUBLIC_HOSTS = new Set(["hephzibahbehulah.com", "www.hephzibahbehulah.com"]);

function json(body, status = 200, origin = "") {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "vary": "Origin"
  };
  if (PUBLIC_HOSTS.has(origin)) {
    headers["access-control-allow-origin"] = "https://" + origin;
    headers["access-control-allow-methods"] = "POST,OPTIONS";
    headers["access-control-allow-headers"] = "content-type,x-hb-session";
    headers["access-control-max-age"] = "86400";
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function preflight(origin) {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "https://" + origin,
      "access-control-allow-methods": "POST,OPTIONS",
      "access-control-allow-headers": "content-type,x-hb-session",
      "access-control-max-age": "86400",
      "vary": "Origin"
    }
  });
}

async function publicTranscribe(request, env) {
  if (!env.AI?.run) return json({ok:false,error:"Voice transcription is not configured."},503);
  const type = String(request.headers.get("content-type") || "").toLowerCase();
  if (!type.startsWith("multipart/form-data")) return json({ok:false,error:"Invalid audio upload."},400);
  let form;
  try { form = await request.formData(); } catch { return json({ok:false,error:"Invalid audio upload."},400); }
  const audio = form.get("audio");
  if (!(audio instanceof File) || !audio.size) return json({ok:false,error:"No audio file was supplied."},400);
  if (!String(audio.type || "").toLowerCase().startsWith("audio/")) return json({ok:false,error:"Only audio uploads are accepted."},415);
  if (audio.size > 25 * 1024 * 1024) return json({ok:false,error:"Audio is larger than 25 MB."},413);

  const ip = String(request.headers.get("CF-Connecting-IP") || "anonymous");
  try {
    const limiter = env.API_LIMITER;
    if (limiter?.limit) {
      const result = await limiter.limit({key:"public-transcribe:"+ip});
      if (!result.success) return json({ok:false,error:"Voice service rate limit reached. Please try again shortly."},429);
    }
  } catch {}

  const model = "@cf/openai/whisper-large-v3-turbo";
  try {
    const result = await env.AI.run(model,{audio:Buffer.from(await audio.arrayBuffer()).toString("base64")});
    if (typeof result?.text !== "string") return json({ok:false,error:"Voice transcription is temporarily unavailable."},503);
    return json({ok:true,text:result.text.trim(),model});
  } catch {
    return json({ok:false,error:"Voice transcription is temporarily unavailable."},503);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const originHost = url.hostname.toLowerCase();
    const servingPublicSite = PUBLIC_HOSTS.has(originHost) || originHost === env.HB_PUBLIC_PREVIEW_HOST;

    if (url.pathname === "/api/chat" && request.method === "POST" && servingPublicSite) return publicSI.fetch(request, env);

    if (url.pathname === "/api/transcribe" && request.method === "OPTIONS" && servingPublicSite) {
      return preflight(originHost);
    }

    if (url.pathname === "/api/transcribe" && request.method === "POST" && servingPublicSite) {
      return publicTranscribe(request, env);
    }

    if (url.pathname === "/cyber-os" || url.pathname === "/cyber-os/") {
      return Response.redirect("https://cyber.hephzibahbehulah.com/", 302);
    }
    if (LEGACY_PRIVATE_PAGES.has(url.pathname) || url.pathname === "/api/knowledge/ingest" || url.pathname.startsWith("/cyber-os/")) {
      return json({ok:false,error:"Route not found."}, 404);
    }
    return legacy.fetch(request, env, ctx);
  }
};
