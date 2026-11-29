// Image generation for the site's art (owner, 29 พ.ย.: "ไม่มี api มาเชื่อมกันไรงี้หรอ"): OpenAI image models through
// Netlify AI Gateway, so no key of our own. Private: the x-key header must hash to KEY_SHA (the key lives only in
// dev/guide_server/.imgkey on the build machine, never in git).
// POST /api/img { prompt, model?, size?, refs?: [base64 png] } → { b64 }
import OpenAI, { toFile } from "openai";
import { createHash } from "node:crypto";
const KEY_SHA = "c2967d11818794a377737c33b1bdfd5fe5a91b05f364d52ea067fa8f7921f76c";

export default async (request: Request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  if (createHash("sha256").update(request.headers.get("x-key") ?? "").digest("hex") !== KEY_SHA) return new Response(null, { status: 403 });
  const { prompt, model = "gpt-image-2.5-flare", size = "1024x1024", refs = [], background = "transparent" } = await request.json();
  const openai = new OpenAI();
  try {
    const r = refs.length
      ? await openai.images.edit({ model, prompt, size, background, image: await Promise.all(refs.map((b: string, i: number) => toFile(Buffer.from(b, "base64"), `ref${i}.png`, { type: "image/png" }))) } as never)
      : await openai.images.generate({ model, prompt, size, background } as never);
    return Response.json({ b64: (r as { data: { b64_json: string }[] }).data[0].b64_json });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
};

export const config = { path: "/api/img" };
