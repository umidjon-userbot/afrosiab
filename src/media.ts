// A portable build supplies local blob URLs before the app boots.
export function media(path: string): string {
  const assets = (window as Window & { afrasiabFiles?: Record<string, string> }).afrasiabFiles
  return assets?.[path.replace(/^\.\//, '')] ?? path
}
