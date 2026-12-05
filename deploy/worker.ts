// SPDX-License-Identifier: MIT

// The catalog's Worker (deploy/wrangler.jsonc): /shots/<id>/<scheme>.png from R2, and the SPA's page of a theme with
// its title, description and link preview image filled in, so that a shared link shows the theme. Everything else is a
// static asset and never reaches this code.

type R2Object = { body: ReadableStream; httpEtag: string };
type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SHOTS: { get(key: string): Promise<R2Object | null> };
};
type Element = { setAttribute(name: string, value: string): void; setInnerContent(content: string): void };
declare class HTMLRewriter {
  on(selector: string, handlers: { element(el: Element): void }): this;
  transform(response: Response): Response;
}
type Index = { themes: { id: string; name: string; description: string }[] };

const set = (attr: string, value: string) => ({ element: (el: Element) => el.setAttribute(attr, value) });

const shotPath = /^\/shots\/([a-z0-9]+(?:-[a-z0-9]+)*)\/(light|dark)\.png$/;
const themePath = /^\/themes\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const shot = shotPath.exec(url.pathname);
    if (shot !== null) {
      const object = await env.SHOTS.get(`shots/${shot[1]}/${shot[2]}.png`);
      if (object === null) return new Response("Not found", { status: 404 });
      return new Response(object.body, {
        headers: {
          "content-type": "image/png",
          etag: object.httpEtag,
          "cache-control": "public, max-age=3600",
          "x-content-type-options": "nosniff",
        },
      });
    }

    const page = await env.ASSETS.fetch(new Request(new URL("/", url)));
    const id = themePath.exec(url.pathname)?.[1];
    if (id === undefined) return page;
    const index = (await (await env.ASSETS.fetch(new Request(new URL("/t/index.json", url)))).json()) as Index;
    const theme = index.themes.find((t) => t.id === id);
    if (theme === undefined) return new Response(page.body, { status: 404, headers: page.headers });
    const title = `${theme.name} — mycroblog themes`;
    return new HTMLRewriter()
      .on("title", { element: (el) => el.setInnerContent(title) })
      .on('meta[property="og:title"]', set("content", title))
      .on('meta[name="description"]', set("content", theme.description))
      .on('meta[property="og:description"]', set("content", theme.description))
      .on('meta[property="og:image"]', set("content", new URL(`/shots/${id}/light.png`, url).href))
      .transform(page);
  },
};
