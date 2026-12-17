export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");
}

// One item per line, empty lines ignored
export function linesToArray(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export const serviceCategories = [
  { value: "social", label: "Social Media Services" },
  { value: "website", label: "Website Development" },
] as const;

export function categoryLabel(value: string) {
  return serviceCategories.find((c) => c.value === value)?.label ?? value;
}

export function publicPath(category: string, slug: string) {
  const page = category === "website" ? "/services/website-development" : "/services/social-media";
  return `${page}#${slug}`;
}