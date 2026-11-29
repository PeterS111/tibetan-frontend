// app/lib/storyQuiz.ts
// Comprehension questions for all 9 short stories and local progress storage.
// Choice ordering is handled centrally by app/lib/choiceOrder.ts via storyExercises.ts.

export type StoryQuestion = {
  q: string;
  answer: string;
  wrong: [string, string, string];
};

export const STORY_PASS_PERCENT = 80;

export const STORY_QUESTIONS: Record<string, StoryQuestion[]> = {
  "stone-lion": [
    { q: "How did the poor man make his living?", answer: "Collecting and selling firewood", wrong: ["Herding yaks", "Selling tsampa", "Working for the rich family"] },
    { q: "What did he offer the stone lion each day?", answer: "A little of his tsampa", wrong: ["Gold coins", "Butter lamps", "Firewood"] },
    { q: "What came out when he reached into the lion's mouth?", answer: "Gold", wrong: ["Water", "Grain", "Silver coins"] },
    { q: "Before what time did he have to pull his hand out?", answer: "Before the sun rose", wrong: ["Before noon", "Before the moon rose", "Before his bag was full"] },
    { q: "What did the poor man say when his bag was full?", answer: "It is enough for his whole life", wrong: ["He needed a bigger bag", "He would come back tomorrow", "He would share it with the rich man"] },
    { q: "What is the moral of the story?", answer: "Greed leads to ruin; generosity brings abundance", wrong: ["Hard work always pays", "Never trust a stone lion", "Wealth brings happiness"] },
  ],
  "potala-palace": [
    { q: "In which city is the Potala Palace?", answer: "Lhasa", wrong: ["Shigatse", "Yarlung", "Dharamsala"] },
    { q: "Who built the White Palace on Red Mountain in 641?", answer: "Songtsen Gampo", wrong: ["The Fifth Dalai Lama", "Sangye Gyatso", "Thonmi Sambhota"] },
    { q: "When were the foundations of the Red Palace laid?", answer: "1645", wrong: ["641", "1690", "1400"] },
    { q: "How many floors does the current palace have?", answer: "13", wrong: ["9", "33", "1000"] },
    { q: "What did the palace become after the Fifth Dalai Lama?", answer: "The Dalai Lamas' residence and seat of government", wrong: ["A school", "A royal tomb", "A market"] },
  ],
  "wealth-of-nor": [
    { q: "What animals does \u201cnor\u201d refer to?", answer: "Yak and dri cattle", wrong: ["Sheep and goats", "Horses", "Wild deer"] },
    { q: "What are nor called because they carry loads?", answer: "The \u201cships\u201d of the high plateau", wrong: ["The kings of the mountains", "The jewels of the grassland", "The horses of the north"] },
    { q: "Which of these is made from the milk of the female nor?", answer: "Butter, yoghurt and cheese", wrong: ["Tsampa", "Rope", "Leather bags"] },
    { q: "What is nor dung used for?", answer: "Fuel", wrong: ["Building houses", "Medicine", "Paint"] },
    { q: "According to the proverb, what do the dark-haired animals depend on?", answer: "The grasslands", wrong: ["The nomads", "The rivers", "The snow mountains"] },
  ],
  "audacious-uncle": [
    { q: "Why did the boy go to his uncle?", answer: "To borrow a little money", wrong: ["To ask for shoes", "To tell him about the gold", "To invite him home"] },
    { q: "What did the stone lion give the boy?", answer: "A pair of shoes", wrong: ["A bag of gold", "A horse", "A field"] },
    { q: "What warning came with the gift?", answer: "Take no more than one step", wrong: ["Never lend them to anyone", "Wear them only at night", "Return them tomorrow"] },
    { q: "What happened to the uncle?", answer: "A golden mountain buried him", wrong: ["He became the richest man", "He lost the shoes", "He returned the gold"] },
    { q: "What had the golden mountain become by the next day?", answer: "A mountain of red earth", wrong: ["A stone lion", "A silver mountain", "A field of barley"] },
  ],
  "sunday-pondering": [
    { q: "Who did the writer go for a walk with?", answer: "Their teacher, Gen Wangmo", wrong: ["Their mother", "An Indian friend", "Classmates"] },
    { q: "Why were the people in the tea house cheering?", answer: "India's satellite found water on the Moon", wrong: ["A cricket match was won", "It was a festival", "A new school had opened"] },
    { q: "Why was Gen Wangmo not as joyful?", answer: "The astronauts were not Tibetan", wrong: ["She was tired", "She disliked television", "She was ill"] },
    { q: "What did the writer decide to do?", answer: "Study traditional and modern subjects well", wrong: ["Become an astronaut in India", "Open a tea house", "Move back to Tibet"] },
  ],
  "foolish-householder": [
    { q: "What did the two thieves want to steal?", answer: "The householder's donkey", wrong: ["His horse", "His coins", "His house"] },
    { q: "What did the second thief put on his own head?", answer: "The donkey's bridle", wrong: ["A golden crown", "A saddle", "A bag of coins"] },
    { q: "How did the thief explain his human form?", answer: "He said his wrongdoing had been purified after a donkey rebirth", wrong: ["He said Indra had turned him into a horse", "He said he was the householder's brother", "He said he had bought the donkey"] },
    { q: "What did the householder give the thief?", answer: "Exactly 50 coins", wrong: ["A new donkey", "Five coins", "His horse"] },
    { q: "Why did the householder pay another 50 coins at the market?", answer: "To buy back his own donkey", wrong: ["To reward the second thief", "To buy a horse", "To pay a fine to Indra"] },
  ],
  "porky-business": [
    { q: "What did the king first order Nichö Zangpo to do with the pig?", answer: "Sell the meat and present all the proceeds", wrong: ["Cook a feast for the servants", "Give it to another king", "Bury it outside the palace"] },
    { q: "Why did nobody buy the pork at the market?", answer: "Nichö Zangpo announced that the pig had died of illness", wrong: ["The price was too high", "The market was closed", "The meat had already melted"] },
    { q: "What did the king choose for himself the first time?", answer: "The meat, leaving the broth for the servants", wrong: ["The broth, leaving the meat for the servants", "Only the hide", "Nothing at all"] },
    { q: "What did the servants drink after the long cooking?", answer: "The flavoursome and nutritious meat broth", wrong: ["Plain hot water", "Butter tea", "Chang"] },
    { q: "Why did the king have to eat the cooked hide?", answer: "The servants had already drunk the broth according to his instructions", wrong: ["He had sold all the broth", "He preferred hide to meat", "Nichö Zangpo had thrown the broth away"] },
    { q: "What happened the next time they ate pork?", answer: "The servants ate the meat and the king received flavourless broth", wrong: ["The king ate everything alone", "They sold all the meat", "The servants received only bones"] },
  ],
  "cat-master": [
    { q: "Why could the ageing cat no longer catch mice easily?", answer: "He was old and had lost his tail", wrong: ["He had become a monk", "The mice had moved abroad", "He only ate grain"] },
    { q: "What did the cat claim he had received from the monk?", answer: "Upasaka vows", wrong: ["A golden crown", "A new tail", "A small bell"] },
    { q: "What did the cat do after each teaching?", answer: "Caught and ate the last mouse to leave", wrong: ["Fed all the mice grain", "Returned the monk’s possessions", "Buried the bell"] },
    { q: "How did Raphen discover the deception?", answer: "He found mouse bones and fur in the cat’s excrement", wrong: ["The cat confessed", "The monk warned him", "He read the prayer beads"] },
    { q: "What did the mice give the cat to expose him?", answer: "A small bell for his neck", wrong: ["A bag of grain", "A new cushion", "A silver cup"] },
    { q: "How did the bell reveal the truth?", answer: "Its ringing made everyone turn and see the cat catch a mouse", wrong: ["It stopped the cat from speaking", "It made the cat confess his theft", "It frightened away the monk"] },
  ],
  "nomad-jargon": [
    { q: "What determines the movement between pastures?", answer: "Grass, water and temperature", wrong: ["The king’s orders", "Market prices alone", "A fixed village boundary"] },
    { q: "Which seasons’ pastures are mentioned?", answer: "Spring, summer, autumn and winter", wrong: ["Only summer and winter", "Only autumn", "Only spring"] },
    { q: "What does “dowa” affectionately refer to?", answer: "A horse", wrong: ["A sheep", "A goat", "A leather bag"] },
    { q: "Which four types of cattle hair are listed?", answer: "Long coarse hair, short soft hair, tail and mane", wrong: ["Wool, feathers, scales and fur", "Only tail hair", "Only wool and mane"] },
    { q: "What material is the black tent made from?", answer: "Yak hair", wrong: ["Sheep bones", "Horse leather", "Barley straw"] },
    { q: "Which foods appear in the final section?", answer: "Butter, cheese, tsampa, dumplings and yoghurt", wrong: ["Rice, fish and oranges", "Only meat", "Only vegetables"] },
  ],
};

export function storyScore(correct: number, total: number) {
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { percent, passed: percent >= STORY_PASS_PERCENT };
}

// ---- Browser-saved comprehension progress (synced with Dashboard Card III via hubProgress.ts) ----

export const STORY_PROGRESS_STORAGE_KEY = "loplao:story-progress";
export const STORY_PROGRESS_EVENT = "loplao:story-progress";

export type StoryRecord = {
  best: number;
  passed: boolean;
  /** Mirrored for app/lib/hubProgress.ts Dashboard Card III counter */
  understood: boolean;
};

export function readStoryProgress(): Record<string, StoryRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORY_PROGRESS_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const out: Record<string, StoryRecord> = {};
    for (const [slug, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (val && typeof val === "object") {
        const rec = val as Partial<StoryRecord>;
        const passed = Boolean(rec.passed || rec.understood);
        out[slug] = {
          best: typeof rec.best === "number" ? rec.best : 0,
          passed,
          understood: passed,
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveStoryResult(slug: string, percent: number): Record<string, StoryRecord> {
  const all = readStoryProgress();
  const prev = all[slug];
  const passed = (prev?.passed ?? false) || percent >= STORY_PASS_PERCENT;
  all[slug] = {
    best: Math.max(prev?.best ?? 0, percent),
    passed,
    understood: passed,
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORY_PROGRESS_STORAGE_KEY, JSON.stringify(all));
      window.dispatchEvent(new Event(STORY_PROGRESS_EVENT));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // storage unavailable
    }
  }
  return all;
}
