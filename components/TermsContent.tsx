'use client';

import Link from 'next/link';
import type { Locale } from '@/lib/i18n/types';
import { CONTACT_EMAIL } from '@/lib/site';
import EditorialPageShell from './EditorialPageShell';
import { useI18n } from './LanguageProvider';

interface TermsSection {
  heading: string;
  paragraphs: string[];
}

const TERMS_SECTIONS: Record<Locale, TermsSection[]> = {
  en: [
    {
      heading: '1. Scope of Service',
      paragraphs: [
        'Framecut provides an informational movie and television discovery index with metadata summaries and embedded official trailers. Framecut does not host, distribute, or stream full copyrighted films or television episodes.',
      ],
    },
    {
      heading: '2. Acceptable Use',
      paragraphs: [
        'You agree not to abuse, scrape at scale, disrupt, or attempt unauthorized access to Framecut API endpoints or administrative routes. Automated excessive requests may be rate-limited or blocked.',
      ],
    },
    {
      heading: '3. Third-Party Content and Attribution',
      paragraphs: [
        'Film and series metadata, release years, ratings, and artwork references are provided via public entertainment indexes (such as OMDb, IMDb, and TMDB). Official trailers are played through YouTube embeds subject to YouTube’s Terms of Service.',
        'All trademarks, movie titles, and promotional imagery remain the property of their respective copyright holders.',
      ],
    },
    {
      heading: '4. Advertising and External Links',
      paragraphs: [
        'Framecut may display third-party advertisements (including Google AdSense) and external reference links. We are not responsible for the content, availability, or pricing of third-party streaming platforms or advertisers.',
      ],
    },
    {
      heading: '5. Disclaimer of Warranties',
      paragraphs: [
        'The service is provided “as is” without warranties regarding uninterrupted availability or complete accuracy of regional streaming catalogs. Release dates and catalog availability are subject to change by studios and platforms.',
      ],
    },
    {
      heading: '6. Changes and Contact',
      paragraphs: [
        `We may update these Terms of Service to reflect operational or legal updates. Questions regarding these terms may be sent to ${CONTACT_EMAIL}.`,
      ],
    },
  ],
  es: [
    {
      heading: '1. Alcance del Servicio',
      paragraphs: [
        'Framecut ofrece un índice informativo de descubrimiento de películas y series con metadatos y tráilers oficiales integrados. Framecut no aloja, distribuye ni transmite obras completas protegidas por derechos de autor.',
      ],
    },
    {
      heading: '2. Uso Aceptable',
      paragraphs: [
        'Aceptas no abusar del servicio, realizar extracción masiva automatizada ni intentar acceder sin autorización a las rutas administrativas o de API.',
      ],
    },
    {
      heading: '3. Contenido de Terceros',
      paragraphs: [
        'Los metadatos de títulos, años de estreno y calificaciones provienen de índices públicos (OMDb, IMDb, TMDB). Los tráilers oficiales se reproducen mediante YouTube conforme a sus Términos de Servicio.',
        'Todas las marcas, títulos e imágenes promocionales pertenecen a sus respectivos titulares.',
      ],
    },
    {
      heading: '4. Publicidad y Enlaces Externos',
      paragraphs: [
        'Framecut puede mostrar anuncios de terceros (incluido Google AdSense) y enlaces externos. No somos responsables de la disponibilidad ni las condiciones de plataformas externas.',
      ],
    },
    {
      heading: '5. Exención de Garantías',
      paragraphs: [
        'El servicio se ofrece “tal cual”, sin garantías de disponibilidad ininterrumpida o exactitud permanente de catálogos regionales.',
      ],
    },
    {
      heading: '6. Modificaciones y Contacto',
      paragraphs: [
        `Podemos actualizar estos Términos de Servicio periódicamente. Para consultas escribe a ${CONTACT_EMAIL}.`,
      ],
    },
  ],
  fr: [
    {
      heading: '1. Objet du Service',
      paragraphs: [
        'Framecut fournit un index informatif de films et séries accompagné de métadonnées vérifiées et de bandes-annonces officielles intégrées. Framecut n’héberge ni ne diffuse aucun film ou épisode complet.',
      ],
    },
    {
      heading: '2. Utilisation Acceptable',
      paragraphs: [
        'Vous vous engagez à ne pas perturber le service, effectuer d’extraction automatisée massive ni tenter d’accéder sans autorisation aux routes d’API ou d’administration.',
      ],
    },
    {
      heading: '3. Contenus Tiers et Propriété Intellectuelle',
      paragraphs: [
        'Les métadonnées proviennent d’index publics (OMDb, IMDb, TMDB). Les bandes-annonces officielles sont lues via YouTube conformément aux Conditions d’utilisation de YouTube.',
        'Toutes les marques, titres et visuels promotionnels demeurent la propriété de leurs détenteurs respectifs.',
      ],
    },
    {
      heading: '4. Publicité et Liens Externes',
      paragraphs: [
        'Framecut peut afficher des annonces tierces (dont Google AdSense) et des liens vers des plateformes externes dont nous ne contrôlons ni le contenu ni la tarification.',
      ],
    },
    {
      heading: '5. Limitation de Responsabilité',
      paragraphs: [
        'Le service est fourni « en l’état », sans garantie de disponibilité continue ou d’exactitude permanente des catalogues régionaux.',
      ],
    },
    {
      heading: '6. Modifications et Contact',
      paragraphs: [
        `Ces conditions peuvent être mises à jour pour refléter les évolutions du service. Contact : ${CONTACT_EMAIL}.`,
      ],
    },
  ],
  pt: [
    {
      heading: '1. Escopo do Serviço',
      paragraphs: [
        'O Framecut oferece um índice informativo de descoberta de filmes e séries com metadados verificados e trailers oficiais incorporados. O Framecut não hospeda, distribui nem transmite obras completas protegidas por direitos autorais.',
      ],
    },
    {
      heading: '2. Uso Aceitável',
      paragraphs: [
        'Você concorda em não abusar dos recursos, realizar extração automatizada em massa ou tentar acesso não autorizado às rotas administrativas ou de API.',
      ],
    },
    {
      heading: '3. Conteúdo de Terceiros',
      paragraphs: [
        'Metadados de títulos, anos de lançamento e avaliações são obtidos de índices públicos (OMDb, IMDb, TMDB). Trailers oficiais são exibidos pelo YouTube segundo os Termos de Serviço do YouTube.',
        'Todas as marcas, títulos e imagens promocionais pertencem aos respectivos detentores de direitos.',
      ],
    },
    {
      heading: '4. Publicidade e Links Externos',
      paragraphs: [
        'O Framecut pode exibir anúncios de terceiros (incluindo Google AdSense) e links externos. Não nos responsabilizamos pelo conteúdo ou disponibilidade de serviços externos.',
      ],
    },
    {
      heading: '5. Isenção de Garantias',
      paragraphs: [
        'O serviço é fornecido “como está”, sem garantias de disponibilidade ininterrupta ou precisão contínua dos catálogos regionais.',
      ],
    },
    {
      heading: '6. Alterações e Contato',
      paragraphs: [
        `Estes Termos de Uso podem ser atualizados periodicamente. Para dúvidas, entre em contato pelo e-mail ${CONTACT_EMAIL}.`,
      ],
    },
  ],
};

export default function TermsContent() {
  const { locale, t } = useI18n();
  const sections = TERMS_SECTIONS[locale] ?? TERMS_SECTIONS.en;

  return (
    <EditorialPageShell
      currentPath="/terms"
      icon="file"
      titleKey="terms.title"
      subtitleKey="terms.subtitle"
    >
      <p className="font-mono text-xs uppercase tracking-wider text-[#737373]">
        {t('terms.effective')}
      </p>

      <div className="divide-y divide-[#262626] border-t border-b border-[#262626]">
        {sections.map((section) => (
          <section key={section.heading} className="space-y-3 py-6">
            <h2 className="font-display text-lg font-semibold text-[#fafafa]">
              {section.heading}
            </h2>
            <div className="space-y-2.5 text-sm leading-relaxed text-[#a3a3a3] sm:text-[15px]">
              {section.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-[#a3a3a3]">
        <Link
          href="/privacy-policy"
          className="text-[#fafafa] underline underline-offset-4"
        >
          {t('nav.privacy')}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/contact"
          className="text-[#fafafa] underline underline-offset-4"
        >
          {t('nav.contact')}
        </Link>
      </div>
    </EditorialPageShell>
  );
}