import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CollectionDetailContent from '@/components/CollectionDetailContent';
import {
  EDITORIAL_COLLECTIONS,
  getCollectionBySlug,
  getCollectionItems,
} from '@/lib/collections';

interface CollectionPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return EDITORIAL_COLLECTIONS.map((collection) => ({
    slug: collection.slug,
  }));
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    return {
      title: 'Collection Not Found',
    };
  }

  return {
    title: collection.copy.en.title,
    description: collection.copy.en.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: CollectionPageProps) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const items = getCollectionItems(collection);
  return <CollectionDetailContent collection={collection} items={items} />;
}
