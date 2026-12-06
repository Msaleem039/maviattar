export function collectionHref(slug: string) {
  return slug === "all" ? "/menu" : `/menu/${slug}`;
}

export function activeCollection(pathname: string) {
  if (pathname === "/menu") return "all";
  const match = pathname.match(/^\/menu\/([^/]+)/);
  return match?.[1] ?? "";
}
