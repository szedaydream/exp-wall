/** 把 public/ 中的资源路径转成带部署 base 的 URL。 */
export function publicUrl(path: string): string {
  const base = import.meta.env.BASE_URL;
  return `${base}${path.replace(/^\/+/, "")}`;
}
