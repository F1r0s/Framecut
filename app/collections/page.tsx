import type { Metadata } from 'next';
import CollectionsIndexContent from '@/components/CollectionsIndexContent';

export const metadata: Metadata = {
  title: 'Collections',
  description:
    'Editorial movie and TV series collections curated by genre, pacing, and era with verified metadata.',
};

export default function CollectionsPage() {
  return <CollectionsIndexContent />;
}