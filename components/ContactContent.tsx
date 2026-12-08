'use client';

import Link from 'next/link';
import { Clock, Mail, Shield } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site';
import ContactForm from './ContactForm';
import EditorialPageShell from './EditorialPageShell';
import { useI18n } from './LanguageProvider';

export default function ContactContent() {
  const { t } = useI18n();

  return (
    <EditorialPageShell
      currentPath="/contact"
      icon="mail"
      titleKey="contact.title"
      subtitleKey="contact.subtitle"
    >
      <div className="grid border-t border-l border-[#262626] sm:grid-cols-3">
        <div className="space-y-1.5 border-r border-b border-[#262626] p-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3]">
            <Mail className="h-3.5 w-3.5 text-[#fafafa]" aria-hidden="true" />
            <span>{t('contact.directEmail')}</span>
          </div>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="block text-sm font-medium text-[#fafafa] underline underline-offset-4"
          >
            {CONTACT_EMAIL}
          </a>
        </div>

        <div className="space-y-1.5 border-r border-b border-[#262626] p-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3]">
            <Clock className="h-3.5 w-3.5 text-[#fafafa]" aria-hidden="true" />
            <span>{t('contact.responseTime')}</span>
          </div>
          <p className="text-sm text-[#fafafa]">{t('contact.responseValue')}</p>
        </div>

        <div className="space-y-1.5 border-r border-b border-[#262626] p-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3]">
            <Shield className="h-3.5 w-3.5 text-[#fafafa]" aria-hidden="true" />
            <span>{t('contact.legalLabel')}</span>
          </div>
          <Link
            href="/privacy-policy"
            className="block text-sm text-[#fafafa] underline underline-offset-4"
          >
            {t('contact.legalLink')}
          </Link>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#fafafa]">
          {t('contact.formHeading')}
        </h2>
        <ContactForm />
      </section>
    </EditorialPageShell>
  );
}