import type { Metadata } from 'next';
import PrivacyPolicyContent from '@/components/PrivacyPolicyContent';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Framecut Privacy Policy covering search queries, cookies, Google AdSense disclosures, embedded YouTube trailers, and user privacy rights.',
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyContent />;
}