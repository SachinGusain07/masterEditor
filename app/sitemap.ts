import { base, categories, tools } from "./registry";
import { info } from "./info";
export default function sitemap() {
  return [
    "/",
    "/master-editor",
    ...Object.keys({ ...categories, ...info }).map((k) => "/" + k),
    ...tools.map((t) => t.url),
  ].map((path) => ({ url: base + path }));
}
