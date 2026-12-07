import type { StaticImageData } from 'next/image';
import type { PosterArtKey } from '@/lib/types';

import zombieArt from '@/src/assets/images/poster_zombie_survival_1796161134272.jpg';
import scifiArt from '@/src/assets/images/poster_scifi_timetravel_1796161134886.jpg';
import heistArt from '@/src/assets/images/poster_neon_heist_1796161137201.jpg';
import thrillerArt from '@/src/assets/images/poster_mind_thriller_1796161136031.jpg';
import crimeArt from '@/src/assets/images/poster_classic_crime_1796161136907.jpg';
import feelgoodArt from '@/src/assets/images/poster_feelgood_comedy_1796161137711.jpg';

export const POSTER_ART_MAP: Record<PosterArtKey, StaticImageData> = {
  zombie: zombieArt,
  scifi: scifiArt,
  heist: heistArt,
  thriller: thrillerArt,
  crime: crimeArt,
  feelgood: feelgoodArt,
};
