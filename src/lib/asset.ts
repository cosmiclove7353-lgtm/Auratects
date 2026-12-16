/**
 * Public asset URL. Normally absolute ("/media/x.webp"). The hosted preview build sets
 * NEXT_PUBLIC_ASSET_BASE="" so paths become relative and resolve against a <base> tag.
 */
const BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "/";
export const asset = (p: string) => BASE + p.replace(/^\//, "");

/** True in the self-contained preview build (hard navigations between exported pages). */
export const IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

/** Map an app route to its exported file, relative to the export root. */
export function exportedFile(href: string) {
  const [path, hash] = href.split("#");
  const clean = (path || "/").replace(/^\/+|\/+$/g, "");
  return (clean ? `${clean}/index.html` : "index.html") + (hash ? `#${hash}` : "");
}
