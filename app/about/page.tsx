import type { Metadata } from 'next';
import AboutContent from '@/components/AboutContent';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn how Framecut structures movie and TV discovery with verified metadata, strict release years, and embedded official trailers.',
};

export default function AboutPage() {
  return <AboutContent />;
}