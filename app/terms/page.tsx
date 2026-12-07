import type { Metadata } from 'next';
import TermsContent from '@/components/TermsContent';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of Service governing access to the Framecut movie and TV discovery index.',
};

export default function TermsPage() {
  return <TermsContent />;
}