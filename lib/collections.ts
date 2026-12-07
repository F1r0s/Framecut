import { VERIFIED_CATALOG } from './catalog';
import type { Locale } from './i18n/types';
import type { MediaTypeFilter, RecommendationItem } from './types';

export interface LocalizedCollectionText {
  title: string;
  description: string;
  editorialIntro: string;
}

export interface EditorialCollection {
  slug: string;
  mediaType: MediaTypeFilter;
  itemIds: string[];
  copy: Record<Locale, LocalizedCollectionText>;
}

export const EDITORIAL_COLLECTIONS: EditorialCollection[] = [
  {
    slug: 'survival-and-outbreak',
    mediaType: 'both',
    itemIds: [
      'tmdb-movie-1100988',
      'tmdb-movie-396535',
      'tmdb-movie-503736',
      'tmdb-movie-72190',
      'tmdb-tv-100088',
      'tmdb-tv-106379',
      'tmdb-movie-19908',
    ],
    copy: {
      en: {
        title: 'Survival & Outbreak Cinema',
        description:
          'High-tension quarantine thrillers, tactical outbreak films, and post-collapse television series.',
        editorialIntro:
          'This index collects verified films and television series centered on contagion, quarantine zones, and resource-scarce survival. Selections span enclosed high-speed chases, character-driven wasteland journeys, and tactical ensemble set pieces.',
      },
      es: {
        title: 'Cine de Supervivencia y Brotes',
        description:
          'Thrillers de cuarentena, películas tácticas de brotes y series postapocalípticas.',
        editorialIntro:
          'Este índice reúne películas y series verificadas centradas en contagios, zonas en cuarentena y supervivencia extrema, desde persecuciones en espacios cerrados hasta travesías por mundos colapsados.',
      },
      fr: {
        title: 'Cinéma de Survie et d’Épidémie',
        description:
          'Thrillers de quarantaine, films d’action épidémiques et séries post-effondrement.',
        editorialIntro:
          'Cet index rassemble des films et séries vérifiés axés sur la contagion, les zones de quarantaine et la survie sous contrainte, mêlant huis clos tendus et récits post-apocalyptiques.',
      },
      pt: {
        title: 'Cinema de Sobrevivência e Surtos',
        description:
          'Suspenses de quarentena, filmes táticos de surto e séries pós-colapso.',
        editorialIntro:
          'Este índice reúne filmes e séries verificados focados em contágio, zonas de quarentena e sobrevivência sob pressão, combinando perseguições intensas e jornadas em mundos devastados.',
      },
    },
  },
  {
    slug: 'time-travel-and-mind-bending',
    mediaType: 'both',
    itemIds: [
      'tmdb-movie-137113',
      'tmdb-movie-577922',
      'tmdb-tv-70523',
      'tmdb-movie-27205',
      'tmdb-movie-603',
      'tmdb-movie-587792',
    ],
    copy: {
      en: {
        title: 'Time Travel & Mind-Bending Sci-Fi',
        description:
          'Non-linear science fiction exploring time loops, simulated realities, and structural puzzles.',
        editorialIntro:
          'Constructed around temporal paradoxes, recursive loops, and layered realities, these verified science-fiction works reward close viewing. The list pairs large-scale action set pieces with intricate mystery plotting.',
      },
      es: {
        title: 'Viajes en el Tiempo y Ciencia Ficción Compleja',
        description:
          'Ciencia ficción no lineal sobre bucles temporales, realidades simuladas y acertijos narrativos.',
        editorialIntro:
          'Estructuradas en torno a paradojas temporales, bucles y capas de realidad, estas obras verificadas combinan acción precisa con misterios de alta complejidad.',
      },
      fr: {
        title: 'Voyage dans le Temps et SF Complexe',
        description:
          'Science-fiction non linéaire explorant boucles temporelles, réalités simulées et récits labyrinthiques.',
        editorialIntro:
          'Construites autour de paradoxes temporels et de réalités imbriquées, ces œuvres vérifiées allient mise en scène tendue et intrigues exigeantes.',
      },
      pt: {
        title: 'Viagem no Tempo e Ficção Científica Complexa',
        description:
          'Ficção científica não linear explorando loops temporais, realidades simuladas e enigmas estruturais.',
        editorialIntro:
          'Estruturadas em torno de paradoxos temporais e múltiplas camadas de realidade, estas obras verificadas unem ação precisa e roteiros complexos.',
      },
    },
  },
  {
    slug: 'precision-heists-and-crime',
    mediaType: 'both',
    itemIds: [
      'tmdb-movie-949',
      'tmdb-movie-339403',
      'tmdb-tv-71446',
      'tmdb-movie-245891',
      'tmdb-movie-807',
    ],
    copy: {
      en: {
        title: 'Precision Heists & Crime Noir',
        description:
          'Methodical vault operations, disciplined crime thrillers, and nocturnal street-level action.',
        editorialIntro:
          'Focused on craft, planning, and tactical execution, this catalog brings together essential heist films, crime dramas, and disciplined investigative thrillers from the 1990s through the modern era.',
      },
      es: {
        title: 'Atracos de Precisión y Cine Criminal',
        description:
          'Operaciones metódicas, thrillers criminales disciplinados y acción nocturna.',
        editorialIntro:
          'Centrada en la planificación y ejecución táctica, esta selección reúne títulos esenciales de atracos, cine negro y suspenso criminal desde los años noventa hasta la actualidad.',
      },
      fr: {
        title: 'Braquages de Précision et Polar',
        description:
          'Opérations méthodiques, thrillers policiers rigoureux et action urbaine nocturne.',
        editorialIntro:
          'Axée sur la préparation et l’exécution tactique, cette sélection rassemble des films et séries de référence autour du braquage et de l’enquête criminelle.',
      },
      pt: {
        title: 'Assaltos de Precisão e Cinema Policial',
        description:
          'Operações metódicas, suspenses criminais disciplinados e ação noturna.',
        editorialIntro:
          'Focada em planejamento e execução tática, esta curadoria reúne clássicos e produções modernas de assalto, investigação criminal e ação.',
      },
    },
  },
  {
    slug: 'plot-twist-thrillers',
    mediaType: 'both',
    itemIds: [
      'tmdb-movie-11324',
      'tmdb-movie-496243',
      'tmdb-tv-95396',
      'tmdb-tv-125988',
      'tmdb-movie-546554',
    ],
    copy: {
      en: {
        title: 'Architectural Plot-Twist Thrillers',
        description:
          'Psychological mysteries, institutional conspiracies, and sharply engineered whodunits.',
        editorialIntro:
          'Each entry in this collection builds misdirection into its core premise—from isolated asylums and subterranean bunkers to corporate memory severance and estate investigations.',
      },
      es: {
        title: 'Thrillers de Giro Argumental',
        description:
          'Misterios psicológicos, conspiraciones institucionales y enigmas policiales de precisión.',
        editorialIntro:
          'Cada título de esta colección construye el desvío narrativo desde su premisa central, abarcando suspenso psicológico, conspiraciones y misterio clásico.',
      },
      fr: {
        title: 'Thrillers à Rebondissements',
        description:
          'Mystères psychologiques, conspirations institutionnelles et enquêtes de précision.',
        editorialIntro:
          'Chaque œuvre de cette sélection repose sur une mécanique de détournement rigoureuse, entre tension psychologique, conspiration et énigme policière.',
      },
      pt: {
        title: 'Suspenses com Reviravoltas',
        description:
          'Mistérios psicológicos, conspirações institucionais e investigações engenhosas.',
        editorialIntro:
          'Cada obra desta coleção constrói a reviravolta diretamente na estrutura narrativa, reunindo mistério psicológico, conspirações e suspense investigativo.',
      },
    },
  },
  {
    slug: 'smart-comedies',
    mediaType: 'both',
    itemIds: [
      'tmdb-movie-546554',
      'tmdb-movie-587792',
      'tmdb-tv-97546',
      'tmdb-movie-19908',
    ],
    copy: {
      en: {
        title: 'Sharp & High-Concept Comedies',
        description:
          'Ensemble mysteries, loop comedies, and briskly written series with high replay value.',
        editorialIntro:
          'Curated for tight pacing and strong script mechanics, these comedies pair sharp dialogue with distinctive genre frameworks ranging from whodunit ensembles to sci-fi loops.',
      },
      es: {
        title: 'Comedias Inteligentes y de Alto Concepto',
        description:
          'Misterios corales, comedias de bucles temporales y series ágiles bien escritas.',
        editorialIntro:
          'Seleccionadas por su ritmo preciso y solidez de guion, estas comedias combinan diálogos agudos con estructuras de género bien definidas.',
      },
      fr: {
        title: 'Comédies Ingénieuses et Rythmées',
        description:
          'Enquêtes chorales, comédies à boucle temporelle et séries à l’écriture précise.',
        editorialIntro:
          'Choisies pour leur rythme maîtrisé et leur écriture soignée, ces comédies associent dialogues affûtés et concepts narratifs efficaces.',
      },
      pt: {
        title: 'Comédias Inteligentes e de Alto Conceito',
        description:
          'Mistérios em grupo, comédias de loop temporal e séries de roteiro afiado.',
        editorialIntro:
          'Selecionadas pelo ritmo consistente e qualidade de roteiro, estas comédias combinam diálogos precisos com premissas criativas.',
      },
    },
  },
];

export function getCollectionBySlug(slug: string): EditorialCollection | null {
  return EDITORIAL_COLLECTIONS.find((c) => c.slug === slug) ?? null;
}

export function getCollectionItems(
  collection: EditorialCollection
): RecommendationItem[] {
  const byId = new Map(VERIFIED_CATALOG.map((item) => [item.id, item]));
  const items: RecommendationItem[] = [];
  for (const id of collection.itemIds) {
    const found = byId.get(id);
    if (found) items.push(found);
  }
  return items;
}