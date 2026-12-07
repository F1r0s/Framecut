'use client';

import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Clapperboard } from 'lucide-react';
import { useI18n } from './LanguageProvider';

interface IntroSplashProps {
  onComplete: () => void;
}

const INTRO_DURATION_MS = 1200;

export default function IntroSplash({ onComplete }: IntroSplashProps) {
  const { t } = useI18n();

  useEffect(() => {
    const timer = window.setTimeout(onComplete, INTRO_DURATION_MS);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onComplete();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete]);

  return (
    <motion.div
      role="dialog"
      aria-label="Framecut"
      onClick={onComplete}
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.25, ease: 'linear' },
      }}
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#0a0a0a] px-6 select-none"
      data-testid="intro-splash"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="w-full max-w-md border border-[#262626] bg-[#0a0a0a] p-8 text-center"
      >
        <div className="inline-flex items-center justify-center gap-3">
          <Clapperboard className="h-7 w-7 text-[#fafafa]" aria-hidden="true" />
          <span className="font-display text-4xl font-bold tracking-tight text-[#fafafa] sm:text-5xl">
            Framecut
          </span>
        </div>

        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease: 'linear' }}
          className="mt-6 h-px w-full origin-left bg-[#fafafa]"
        />

        <p className="mt-4 text-sm text-[#a3a3a3]">{t('home.subtitle')}</p>

        <span className="mt-6 inline-block border border-[#262626] px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#a3a3a3]">
          {t('home.introSkip')}
        </span>
      </motion.div>
    </motion.div>
  );
}