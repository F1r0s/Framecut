'use client';

import Link from 'next/link';
import type { Locale } from '@/lib/i18n/types';
import { CONTACT_EMAIL } from '@/lib/site';
import EditorialPageShell from './EditorialPageShell';
import { useI18n } from './LanguageProvider';

interface PolicySection {
  heading: string;
  paragraphs: string[];
}

const POLICY_SECTIONS: Record<Locale, PolicySection[]> = {
  en: [
    {
      heading: '1. Overview',
      paragraphs: [
        'Framecut operates without user accounts or login requirements. This Privacy Policy documents the limited technical data processed during searches, trailer playback, cookie preferences, and third-party advertising.',
      ],
    },
    {
      heading: '2. Information Processed',
      paragraphs: [
        'Search queries and filter selections are transmitted to our server solely to generate and verify movie and TV series recommendations. We do not build personal profiles from search prompts.',
        'Hosting infrastructure records standard operational logs (IP address, request path, user agent, timestamp) strictly for security, rate limiting, and service reliability.',
        'Information voluntarily submitted via email or the Contact page is used solely to respond to your inquiry.',
      ],
    },
    {
      heading: '3. Cookies and Google AdSense Advertising',
      paragraphs: [
        'Framecut stores a functional cookie (framecut_locale) to remember your selected interface language and a consent preference record.',
        'Third-party advertising partners, including Google AdSense, use cookies to serve ads based on prior visits to this website or other websites. Google and its partners use advertising cookies to deliver personalized or non-personalized ads depending on your consent choice.',
        'You may manage or opt out of personalized advertising via Google Ads Settings (adssettings.google.com) or aboutads.info/choices, or block cookies in your browser settings.',
      ],
    },
    {
      heading: '4. Embedded YouTube Trailers and External Links',
      paragraphs: [
        'Official trailers are embedded via YouTube privacy-enhanced mode (youtube-nocookie.com). Interacting with an embedded player transmits standard playback telemetry to YouTube (Google LLC) under Google’s Privacy Policy.',
        'Catalog records link externally to IMDb, TMDB, and YouTube. External sites operate under their own privacy policies.',
      ],
    },
    {
      heading: '5. Data Retention, Security, and Rights (GDPR & CCPA)',
      paragraphs: [
        'Operational logs are retained only as long as required for security and diagnostics. We do not sell or rent personal data. All connections use HTTPS encryption.',
        'Visitors in the EEA, UK, California, and other jurisdictions may request access, correction, or deletion of personal data provided directly to us, or withdraw advertising cookie consent at any time.',
      ],
    },
    {
      heading: '6. Children’s Privacy and Contact',
      paragraphs: [
        `Framecut is intended for a general audience and does not knowingly collect personal information from children under 13. Direct privacy inquiries to ${CONTACT_EMAIL}.`,
      ],
    },
  ],
  es: [
    {
      heading: '1. Resumen',
      paragraphs: [
        'Framecut funciona sin cuentas de usuario ni registro. Esta Política de Privacidad detalla los datos técnicos mínimos procesados durante las búsquedas, la reproducción de tráilers y la publicidad de terceros.',
      ],
    },
    {
      heading: '2. Información Procesada',
      paragraphs: [
        'Las consultas de búsqueda y los filtros se envían a nuestro servidor únicamente para generar y verificar recomendaciones de cine y series. No creamos perfiles personales a partir de tus búsquedas.',
        'La infraestructura de alojamiento registra datos técnicos estándar (dirección IP, ruta, navegador y fecha) exclusivamente para seguridad y estabilidad del servicio.',
        'Los datos enviados voluntariamente mediante el formulario de contacto o correo electrónico se utilizan solo para responder tu solicitud.',
      ],
    },
    {
      heading: '3. Cookies y Publicidad de Google AdSense',
      paragraphs: [
        'Framecut utiliza una cookie funcional (framecut_locale) para conservar el idioma elegido y un registro de tu preferencia de consentimiento.',
        'Proveedores de publicidad de terceros, incluido Google AdSense, utilizan cookies para mostrar anuncios según visitas previas a este u otros sitios web, conforme a tu selección de consentimiento.',
        'Puedes gestionar o desactivar la publicidad personalizada en la Configuración de anuncios de Google (adssettings.google.com) o desde tu navegador.',
      ],
    },
    {
      heading: '4. Tráilers de YouTube y Enlaces Externos',
      paragraphs: [
        'Los tráilers oficiales se insertan mediante el dominio de privacidad mejorada de YouTube (youtube-nocookie.com). Al reproducir un video, YouTube (Google LLC) puede procesar datos técnicos según su Política de Privacidad.',
        'Las fichas enlazan a sitios externos como IMDb, TMDB y YouTube, los cuales aplican sus propias políticas.',
      ],
    },
    {
      heading: '5. Retención, Seguridad y Derechos (RGPD y CCPA)',
      paragraphs: [
        'Los registros operativos se conservan solo durante el tiempo necesario para seguridad y diagnóstico. No vendemos ni alquilamos datos personales. Todo el tráfico se cifra mediante HTTPS.',
        'Los usuarios en el EEE, Reino Unido y California pueden solicitar acceso, corrección o eliminación de los datos enviados directamente y modificar su consentimiento en cualquier momento.',
      ],
    },
    {
      heading: '6. Privacidad de Menores y Contacto',
      paragraphs: [
        `Framecut está dirigido al público general y no recopila intencionadamente datos de menores de 13 años. Para consultas de privacidad escribe a ${CONTACT_EMAIL}.`,
      ],
    },
  ],
  fr: [
    {
      heading: '1. Présentation',
      paragraphs: [
        'Framecut fonctionne sans compte utilisateur ni connexion. Cette Politique de confidentialité décrit les données techniques limitées traitées lors des recherches, de la lecture des bandes-annonces et de la diffusion publicitaire.',
      ],
    },
    {
      heading: '2. Données Traitées',
      paragraphs: [
        'Les requêtes de recherche et filtres sont transmis au serveur uniquement pour produire et vérifier les recommandations. Aucun profil personnel n’est constitué à partir de vos recherches.',
        'L’hébergement enregistre des journaux techniques standards (adresse IP, chemin de requête, navigateur, horodatage) à des fins de sécurité et de fiabilité.',
        'Les informations transmises volontairement par e-mail ou via la page Contact servent exclusivement à répondre à votre demande.',
      ],
    },
    {
      heading: '3. Cookies et Publicité Google AdSense',
      paragraphs: [
        'Framecut utilise un cookie fonctionnel (framecut_locale) pour mémoriser la langue sélectionnée ainsi que votre choix de consentement.',
        'Des partenaires publicitaires tiers, dont Google AdSense, utilisent des cookies pour diffuser des annonces en fonction de vos visites antérieures et selon votre consentement.',
        'Vous pouvez désactiver la publicité personnalisée via les Paramètres des annonces Google (adssettings.google.com) ou configurer votre navigateur.',
      ],
    },
    {
      heading: '4. Bandes-annonces YouTube et Liens Externes',
      paragraphs: [
        'Les bandes-annonces officielles sont intégrées via le mode confidentialité renforcée de YouTube (youtube-nocookie.com). La lecture entraîne le traitement de données techniques par YouTube (Google LLC) selon sa politique.',
        'Les fiches comportent des liens vers IMDb, TMDB et YouTube, soumis à leurs propres politiques de confidentialité.',
      ],
    },
    {
      heading: '5. Conservation, Sécurité et Droits (RGPD & CCPA)',
      paragraphs: [
        'Les journaux opérationnels sont conservés uniquement pour la sécurité et le diagnostic. Nous ne vendons ni ne louons aucune donnée personnelle. Les échanges sont chiffrés via HTTPS.',
        'Conformément au RGPD et au CCPA, vous disposez d’un droit d’accès, de rectification, de suppression et de retrait du consentement publicitaire.',
      ],
    },
    {
      heading: '6. Protection des Mineurs et Contact',
      paragraphs: [
        `Framecut s’adresse au grand public et ne collecte pas sciemment de données auprès d’enfants de moins de 13 ans. Contact confidentialité : ${CONTACT_EMAIL}.`,
      ],
    },
  ],
  pt: [
    {
      heading: '1. Visão Geral',
      paragraphs: [
        'O Framecut opera sem contas de usuário ou login. Esta Política de Privacidade descreve os dados técnicos mínimos processados durante buscas, reprodução de trailers e exibição de anúncios.',
      ],
    },
    {
      heading: '2. Informações Processadas',
      paragraphs: [
        'Consultas de busca e filtros são enviados ao servidor apenas para gerar e verificar recomendações de filmes e séries. Não criamos perfis pessoais a partir das pesquisas.',
        'A infraestrutura de hospedagem mantém registros operacionais padrão (IP, rota, navegador, data) exclusivamente para segurança e estabilidade.',
        'Informações enviadas voluntariamente por e-mail ou pela página de Contato são usadas apenas para responder à sua solicitação.',
      ],
    },
    {
      heading: '3. Cookies e Publicidade Google AdSense',
      paragraphs: [
        'O Framecut armazena um cookie funcional (framecut_locale) para lembrar o idioma selecionado e um registro da sua preferência de consentimento.',
        'Parceiros de publicidade terceiros, incluindo o Google AdSense, utilizam cookies para exibir anúncios com base em visitas anteriores, conforme sua escolha de consentimento.',
        'Você pode gerenciar ou desativar anúncios personalizados nas Configurações de Anúncios do Google (adssettings.google.com) ou no seu navegador.',
      ],
    },
    {
      heading: '4. Trailers do YouTube e Links Externos',
      paragraphs: [
        'Os trailers oficiais são incorporados via modo de privacidade aprimorada do YouTube (youtube-nocookie.com). A reprodução envia telemetria técnica ao YouTube (Google LLC) conforme a Política de Privacidade do Google.',
        'Os registros contêm links externos para IMDb, TMDB e YouTube, regidos por suas próprias políticas.',
      ],
    },
    {
      heading: '5. Retenção, Segurança e Direitos (GDPR, LGPD e CCPA)',
      paragraphs: [
        'Registros operacionais são mantidos apenas pelo tempo necessário para segurança e diagnóstico. Não vendemos nem alugamos dados pessoais. Todo o tráfego utiliza criptografia HTTPS.',
        'Usuários podem solicitar acesso, correção ou exclusão de dados fornecidos diretamente e alterar o consentimento de cookies a qualquer momento.',
      ],
    },
    {
      heading: '6. Privacidade de Menores e Contato',
      paragraphs: [
        `O Framecut destina-se ao público geral e não coleta intencionalmente dados de menores de 13 anos. Para dúvidas de privacidade, escreva para ${CONTACT_EMAIL}.`,
      ],
    },
  ],
};

export default function PrivacyPolicyContent() {
  const { locale, t } = useI18n();
  const sections = POLICY_SECTIONS[locale] ?? POLICY_SECTIONS.en;

  return (
    <EditorialPageShell
      currentPath="/privacy-policy"
      icon="shield"
      titleKey="privacy.title"
      subtitleKey="privacy.subtitle"
    >
      <p className="font-mono text-xs uppercase tracking-wider text-[#737373]">
        {t('privacy.effective')}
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
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="text-[#fafafa] underline underline-offset-4"
        >
          {CONTACT_EMAIL}
        </a>
        <span aria-hidden="true">/</span>
        <Link
          href="/contact"
          className="text-[#fafafa] underline underline-offset-4"
        >
          {t('nav.contact')}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/terms"
          className="text-[#fafafa] underline underline-offset-4"
        >
          {t('nav.terms')}
        </Link>
      </div>
    </EditorialPageShell>
  );
}