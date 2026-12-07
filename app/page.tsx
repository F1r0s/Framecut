import DiscoveryWorkspace from '@/components/DiscoveryWorkspace';
import { VERIFIED_CATALOG } from '@/lib/catalog';

function buildVisuallyDiverseDeck() {
  // Interleave catalog items by visual artKey so the left, center, and right
  // carousel cards always show distinct poster atmospheres on entry.
  const buckets = new Map<string, typeof VERIFIED_CATALOG>();
  for (const item of VERIFIED_CATALOG) {
    const list = buckets.get(item.artKey) ?? [];
    list.push(item);
    buckets.set(item.artKey, list);
  }
  const ordered: typeof VERIFIED_CATALOG = [];
  const keys = Array.from(buckets.keys());
  let remaining = VERIFIED_CATALOG.length;
  while (remaining > 0) {
    for (const key of keys) {
      const list = buckets.get(key);
      if (list && list.length > 0) {
        ordered.push(list.shift()!);
        remaining--;
      }
    }
  }
  return ordered;
}

interface HomePageProps {
  searchParams: Promise<{
    skipIntro?: string;
    autostart?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const skipIntro = params?.skipIntro === '1' || params?.autostart === '1';

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <DiscoveryWorkspace
        initialCatalog={buildVisuallyDiverseDeck()}
        skipIntro={skipIntro}
      />
    </main>
  );
}
