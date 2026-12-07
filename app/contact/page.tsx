import type { Metadata } from 'next';
import ContactContent from '@/components/ContactContent';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact Framecut for metadata corrections, technical reports, privacy requests, or advertising inquiries.',
};

export default function ContactPage() {
  return <ContactContent />;
}