'use client';

import { useState } from 'react';
import { Check, Mail, Send } from 'lucide-react';
import type { TranslationKey } from '@/lib/i18n/types';
import { useI18n } from './LanguageProvider';

const TOPIC_KEYS: TranslationKey[] = [
  'contact.topic.general',
  'contact.topic.correction',
  'contact.topic.bug',
  'contact.topic.privacy',
  'contact.topic.advertising',
];

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const CONTACT_EMAIL = 'contact@framecut.app';

export default function ContactForm() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topicKey, setTopicKey] = useState<TranslationKey>('contact.topic.general');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = t('contact.errName');
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = t('contact.errEmail');
    }
    if (message.trim().length < 10) {
      nextErrors.message = t('contact.errMessage');
    }
    return nextErrors;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setTopicKey('contact.topic.general');
    setMessage('');
    setErrors({});
    setSubmitted(false);
  };

  const topicLabel = t(topicKey);
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `[Framecut] ${topicLabel} — ${name.trim()}`
  )}&body=${encodeURIComponent(
    `Name: ${name.trim()}\nEmail: ${email.trim()}\nSubject: ${topicLabel}\n\n${message.trim()}`
  )}`;

  if (submitted) {
    return (
      <div
        role="status"
        data-testid="contact-success"
        className="border border-[#fafafa] bg-[#0a0a0a] p-6"
      >
        <div className="flex items-start gap-3">
          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#fafafa]" aria-hidden="true" />
          <div className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#fafafa]">
              {t('contact.successTitle')}
            </h3>
            <p className="text-sm leading-relaxed text-[#a3a3a3]">
              {t('contact.successBody')}{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-[#fafafa] underline underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={mailtoHref}
                className="inline-flex min-h-[42px] items-center gap-2 border border-[#fafafa] bg-[#fafafa] px-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('contact.openEmail')}</span>
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[42px] items-center border border-[#262626] px-4 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
              >
                {t('contact.sendAnother')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 border border-[#262626] bg-[#0a0a0a] p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3]"
          >
            {t('contact.nameLabel')}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className="mt-2 min-h-[44px] w-full border border-[#262626] bg-[#0a0a0a] px-3 text-sm text-[#fafafa] placeholder:text-[#737373] focus:border-[#fafafa] focus:outline-none"
          />
          {errors.name && (
            <p
              id="contact-name-error"
              role="alert"
              className="mt-1.5 font-mono text-xs text-[#fafafa]"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3]"
          >
            {t('contact.emailLabel')}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className="mt-2 min-h-[44px] w-full border border-[#262626] bg-[#0a0a0a] px-3 text-sm text-[#fafafa] placeholder:text-[#737373] focus:border-[#fafafa] focus:outline-none"
          />
          {errors.email && (
            <p
              id="contact-email-error"
              role="alert"
              className="mt-1.5 font-mono text-xs text-[#fafafa]"
            >
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-topic"
          className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3]"
        >
          {t('contact.topicLabel')}
        </label>
        <select
          id="contact-topic"
          name="topic"
          value={topicKey}
          onChange={(e) => setTopicKey(e.target.value as TranslationKey)}
          className="mt-2 min-h-[44px] w-full border border-[#262626] bg-[#0a0a0a] px-3 text-sm text-[#fafafa] focus:border-[#fafafa] focus:outline-none"
        >
          {TOPIC_KEYS.map((key) => (
            <option key={key} value={key} className="bg-[#0a0a0a] text-[#fafafa]">
              {t(key)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3]"
        >
          {t('contact.messageLabel')}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: undefined }));
            }
          }}
          placeholder={t('contact.messagePlaceholder')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className="mt-2 w-full border border-[#262626] bg-[#0a0a0a] p-3 text-sm leading-relaxed text-[#fafafa] placeholder:text-[#737373] focus:border-[#fafafa] focus:outline-none"
        />
        {errors.message && (
          <p
            id="contact-message-error"
            role="alert"
            className="mt-1.5 font-mono text-xs text-[#fafafa]"
          >
            {errors.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#262626] pt-4">
        <p className="font-mono text-xs text-[#737373]">{t('contact.replyNote')}</p>
        <button
          type="submit"
          className="inline-flex min-h-[42px] items-center gap-2 border border-[#fafafa] bg-[#fafafa] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('contact.submit')}</span>
        </button>
      </div>
    </form>
  );
}