/**
 * Seed curriculum for Articulation Practice.
 * Phonemes: TH, R, L, V, SH, CH + technical interview vocabulary.
 */

export interface SeedItem {
  text: string;
  ipa?: string;
  tipMouthPosition: string;
  tipNotes?: string;
  exampleSentence?: string;
  difficulty?: number;
}

export interface SeedCategory {
  slug: string;
  title: string;
  type: 'phoneme' | 'technical_word';
  description: string;
  sortOrder: number;
  items: SeedItem[];
}

export const ARTICULATION_SEED: SeedCategory[] = [
  {
    slug: 'th',
    title: 'TH Sound',
    type: 'phoneme',
    description: 'Practice voiced and voiceless TH — common for many English learners.',
    sortOrder: 1,
    items: [
      {
        text: 'think',
        ipa: '/θɪŋk/',
        tipMouthPosition:
          'Place the tip of your tongue lightly between your teeth. Blow air out for a soft “th”. Do not use “t” or “s”.',
        tipNotes: 'Voiceless TH. Keep the tongue relaxed — no buzzing.',
        exampleSentence: 'I think this architecture is solid.',
        difficulty: 1,
      },
      {
        text: 'three',
        ipa: '/θriː/',
        tipMouthPosition:
          'Tongue between teeth for TH, then quickly move into the R glide. Avoid saying “tree”.',
        exampleSentence: 'We shipped three releases last quarter.',
        difficulty: 2,
      },
      {
        text: 'this',
        ipa: '/ðɪs/',
        tipMouthPosition:
          'Tongue between teeth and vibrate your vocal cords for a voiced TH. Feel a gentle buzz.',
        tipNotes: 'Voiced TH — different from “dis”.',
        exampleSentence: 'This repository contains the API.',
        difficulty: 1,
      },
      {
        text: 'authentication',
        ipa: '/ɔːˌθentɪˈkeɪʃn/',
        tipMouthPosition:
          'Hit the TH in the middle clearly: au-then-ti-ca-tion. Tongue between teeth on “th”.',
        exampleSentence: 'We use JWT for authentication.',
        difficulty: 3,
      },
    ],
  },
  {
    slug: 'r',
    title: 'R Sound',
    type: 'phoneme',
    description: 'American-style R — curl without touching the roof of the mouth hard.',
    sortOrder: 2,
    items: [
      {
        text: 'react',
        ipa: '/riˈækt/',
        tipMouthPosition:
          'Pull the tongue tip back slightly without touching the teeth. Round the lips a little for “ree”.',
        exampleSentence: 'I work with React Native every day.',
        difficulty: 1,
      },
      {
        text: 'repository',
        ipa: '/rɪˈpɒzɪtəri/',
        tipMouthPosition:
          'Start with a clear R, then keep vowels open: re-POZ-i-to-ry. Do not replace R with L.',
        exampleSentence: 'Push your branch to the repository.',
        difficulty: 2,
      },
      {
        text: 'architecture',
        ipa: '/ˈɑːrkɪtektʃər/',
        tipMouthPosition:
          'Strong opening R in “ar”. Keep the tongue pulled back; finish with a soft “chur”.',
        exampleSentence: 'Explain the system architecture clearly.',
        difficulty: 3,
      },
    ],
  },
  {
    slug: 'l',
    title: 'L Sound',
    type: 'phoneme',
    description: 'Clear L — tongue tip touches the ridge behind your upper teeth.',
    sortOrder: 3,
    items: [
      {
        text: 'local',
        ipa: '/ˈləʊkl/',
        tipMouthPosition:
          'Touch the tip of your tongue to the alveolar ridge (behind upper teeth). Let air flow around the sides.',
        exampleSentence: 'We run the app on localhost.',
        difficulty: 1,
      },
      {
        text: 'deployment',
        ipa: '/dɪˈplɔɪmənt/',
        tipMouthPosition:
          'Clear L in “ploy”: tongue tip up, then release into “oy”. Avoid a dark mumbled L.',
        exampleSentence: 'Our deployment pipeline is automated.',
        difficulty: 2,
      },
      {
        text: 'scalability',
        ipa: '/ˌskeɪləˈbɪləti/',
        tipMouthPosition:
          'Two L sounds — each time lift the tongue tip cleanly. Break it: sca-la-bi-li-ty.',
        exampleSentence: 'Scalability matters for this service.',
        difficulty: 3,
      },
    ],
  },
  {
    slug: 'v',
    title: 'V Sound',
    type: 'phoneme',
    description: 'Voiced V — upper teeth on lower lip with vibration.',
    sortOrder: 4,
    items: [
      {
        text: 'version',
        ipa: '/ˈvɜːrʒn/',
        tipMouthPosition:
          'Lightly bite the lower lip with upper teeth and voice the sound. Not “ber” or “wer”.',
        exampleSentence: 'Which Node.js version do you use?',
        difficulty: 1,
      },
      {
        text: 'available',
        ipa: '/əˈveɪləbl/',
        tipMouthPosition:
          'Start with schwa, then clear V: teeth on lip, buzz, then “ay-luh-bul”.',
        exampleSentence: 'Is the API available locally?',
        difficulty: 2,
      },
      {
        text: 'performance',
        ipa: '/pərˈfɔːrməns/',
        tipMouthPosition:
          'No V here — focus on clear consonants. Keep “for” open; finish with soft “məns”.',
        tipNotes: 'Included for interview fluency near V practice sets.',
        exampleSentence: 'We improved list performance by 40%.',
        difficulty: 2,
      },
    ],
  },
  {
    slug: 'sh',
    title: 'SH Sound',
    type: 'phoneme',
    description: 'SH — rounded lips, tongue raised, continuous air.',
    sortOrder: 5,
    items: [
      {
        text: 'push',
        ipa: '/pʊʃ/',
        tipMouthPosition:
          'Round lips slightly, raise the tongue, and push air for a soft “sh”. Avoid “s”.',
        exampleSentence: 'Please push your code to main.',
        difficulty: 1,
      },
      {
        text: 'session',
        ipa: '/ˈseʃn/',
        tipMouthPosition:
          'Clear SH in the middle: se-shun. Lips forward, continuous airflow.',
        exampleSentence: 'JWT stores the user session claim.',
        difficulty: 2,
      },
      {
        text: 'optimization',
        ipa: '/ˌɒptɪmaɪˈzeɪʃn/',
        tipMouthPosition:
          'Finish with SH: op-ti-mi-ZAY-shun. Keep lips rounded on the final “shun”.',
        exampleSentence: 'Database optimization reduced latency.',
        difficulty: 3,
      },
    ],
  },
  {
    slug: 'ch',
    title: 'CH Sound',
    type: 'phoneme',
    description: 'CH — a stop then a release (t + sh blended).',
    sortOrder: 6,
    items: [
      {
        text: 'change',
        ipa: '/tʃeɪndʒ/',
        tipMouthPosition:
          'Tongue tip touches the ridge, then releases into SH. One sharp “ch”, not “shange”.',
        exampleSentence: 'We need to change the schema carefully.',
        difficulty: 1,
      },
      {
        text: 'architecture',
        ipa: '/ˈɑːrkɪtektʃər/',
        tipMouthPosition:
          'The “tec-chur” ending uses CH. Stop then release: tek-chur.',
        exampleSentence: 'Describe your preferred architecture pattern.',
        difficulty: 3,
      },
      {
        text: 'feature',
        ipa: '/ˈfiːtʃər/',
        tipMouthPosition:
          'Fee + CH + er. Make the CH crisp; do not say “feeter”.',
        exampleSentence: 'This feature is ready for QA.',
        difficulty: 2,
      },
    ],
  },
  {
    slug: 'technical-words',
    title: 'Technical Interview Words',
    type: 'technical_word',
    description: 'High-frequency engineering terms — pronounce clearly in interviews.',
    sortOrder: 7,
    items: [
      {
        text: 'Architecture',
        ipa: '/ˈɑːrkɪtektʃər/',
        tipMouthPosition: 'AR-ki-tek-chur. Stress the first syllable; crisp CH at the end.',
        exampleSentence: 'I designed a modular architecture.',
        difficulty: 2,
      },
      {
        text: 'Repository',
        ipa: '/rɪˈpɒzɪtəri/',
        tipMouthPosition: 're-POZ-i-to-ry. Clear R start; open O in “poz”.',
        exampleSentence: 'The repository pattern keeps data access clean.',
        difficulty: 2,
      },
      {
        text: 'Authentication',
        ipa: '/ɔːˌθentɪˈkeɪʃn/',
        tipMouthPosition: 'au-then-ti-CAY-shun. Tongue between teeth on TH.',
        exampleSentence: 'Authentication happens before authorization.',
        difficulty: 3,
      },
      {
        text: 'Performance',
        ipa: '/pərˈfɔːrməns/',
        tipMouthPosition: 'per-FOR-məns. Stress “for”; keep R light.',
        exampleSentence: 'We profiled performance bottlenecks.',
        difficulty: 2,
      },
      {
        text: 'Optimization',
        ipa: '/ˌɒptɪmaɪˈzeɪʃn/',
        tipMouthPosition: 'op-ti-mi-ZAY-shun. Long “ay” before final SH.',
        exampleSentence: 'Query optimization fixed the timeout.',
        difficulty: 3,
      },
      {
        text: 'Deployment',
        ipa: '/dɪˈplɔɪmənt/',
        tipMouthPosition: 'de-PLOY-mənt. Clear L before “oy”.',
        exampleSentence: 'Deployment takes under five minutes.',
        difficulty: 2,
      },
      {
        text: 'JavaScript',
        ipa: '/ˈdʒɑːvəskrɪpt/',
        tipMouthPosition: 'JA-va-script. Soft J start; crisp final “pt”.',
        exampleSentence: 'JavaScript runs on the client and server.',
        difficulty: 1,
      },
      {
        text: 'React Native',
        ipa: '/riˈækt ˈneɪtɪv/',
        tipMouthPosition: 'ree-ACT NAY-tiv. Pause lightly between words; clear R and T.',
        exampleSentence: 'I build mobile apps with React Native.',
        difficulty: 2,
      },
      {
        text: 'Database',
        ipa: '/ˈdeɪtəbeɪs/',
        tipMouthPosition: 'DAY-tuh-base. Keep T light; clear “base”.',
        exampleSentence: 'MySQL is our primary database.',
        difficulty: 1,
      },
      {
        text: 'Sequelize',
        ipa: '/ˈsiːkwəlaɪz/',
        tipMouthPosition: 'SEE-kwuh-lize. Soft L; long “ize” ending — not “sequel-eyes” rushed.',
        exampleSentence: 'We use Sequelize as our ORM.',
        difficulty: 2,
      },
    ],
  },
];
