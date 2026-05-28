export const heroTypewriterConfig = {
  prefix: "Мы разрабатываем ",
  suffix: "которые приносят высокую конверсию",
  highlights: [
    "сайты",
    "лендинги",
    "веб-сервисы",
    "интерфейсы",
    "CRM-системы",
    "digital-продукты",
  ],
  typeMs: 58,
  typeJitterMs: 8,
  deleteMs: 58,
  rewindStepMs: 42,
  returnStepMs: 36,
  morphMs: 260,
  pauseMs: 2800,
  rewindMs: 720,
} as const;

export type HeroTypewriterConfig = typeof heroTypewriterConfig;

export function buildHeroPhrase(
  config: HeroTypewriterConfig,
  highlightIndex: number,
) {
  const highlight =
    config.highlights[highlightIndex % config.highlights.length] ?? "";
  return `${config.prefix}${highlight}\n${config.suffix}`;
}

export function getLongestHighlightIndex(config: HeroTypewriterConfig) {
  let index = 0;

  config.highlights.forEach((word, wordIndex) => {
    if (word.length > (config.highlights[index]?.length ?? 0)) {
      index = wordIndex;
    }
  });

  return index;
}

export function getLongestHighlight(config: HeroTypewriterConfig) {
  return config.highlights[getLongestHighlightIndex(config)] ?? "";
}

export function getLongestHeroPhrase(config: HeroTypewriterConfig) {
  const longestHighlight = config.highlights.reduce(
    (longest, word) => (word.length > longest.length ? word : longest),
    "",
  );
  return `${config.prefix}${longestHighlight}\n${config.suffix}`;
}

export const heroMorphStyleClasses = [
  "typewriter-morph--normal",
  "typewriter-morph--italic",
  "typewriter-morph--bold",
  "typewriter-morph--mono",
  "typewriter-morph--accent",
  "typewriter-morph--wide",
  "typewriter-morph--underline",
] as const;

export type HeroMorphStyleClass = (typeof heroMorphStyleClasses)[number];

export const heroMorphStyleCount = heroMorphStyleClasses.length;

export function getHeroMorphStyleClass(morphStyleIndex: number): HeroMorphStyleClass {
  return heroMorphStyleClasses[
    morphStyleIndex % heroMorphStyleClasses.length
  ] ?? heroMorphStyleClasses[0];
}
