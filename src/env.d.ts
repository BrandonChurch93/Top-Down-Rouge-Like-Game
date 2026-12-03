declare module 'virtual:showcase-config' {
  export interface RuntimeConfig {
    name: string;
    pageTitle: string;
    slug: string;
    seed: number;
    planCommit: string;
    windows: Record<string, { name: string; width: number; height: number }>;
    formats: string[];
    modes: string[];
    tiers: { preview: unknown; final: unknown };
    renderer: string;
    packs: boolean;
    notChecked: string[];
    hashes: { config: string; planValues: string; lock: string };
    versions: Record<string, string | null>;
  }
  const config: RuntimeConfig;
  export default config;
}
