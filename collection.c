import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CollectionDetailContent from '@/components/CollectionDetailContent';
import {
  EDITORIAL_COLLECTIONS,
  getCollectionBySlug,
  getCollectionItems,
} from '@/lib/collections';

interface CollectionDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return EDITORIAL_COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: CollectionDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    return { title: 'Not Found' };
  }

  return {
    title: collection.copy.en.title,
    description: collection.copy.en.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: CollectionDetailPageProps) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const items = getCollectionItems(collection);
  return <CollectionDetailContent collection={collection} items={items} />;
}