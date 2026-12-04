// app/data/storyLessons.ts
// Learning material layered on top of the original stories in app/data/stories.ts.
// Browser-safe. Every Tibetan word, grammar example and sentence appears verbatim in its story.

export type StoryLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export const LEVEL_LABELS: Record<StoryLevel, string> = {
  A1: "A1 · Beginner",
  A2: "A2 · Elementary",
  B1: "B1 · Pre-intermediate",
  B2: "B2 · Upper-intermediate",
  C1: "C1 · Advanced",
};

export type VocabItem = {
  bo: string; // verbatim as it appears in the story
  en: string;
  type: string;
  exampleBo: string;
  exampleEn: string;
};

export type GrammarPoint = {
  title: string;
  explanation: string;
  storyExample: string; // verbatim from the story
  storyExampleEn: string;
  breakdown: { part: string; meaning: string }[];
  examples: { bo: string; en: string }[];
  practice: { q: string; answer: string; wrong: [string, string, string] };
};

export type BuildSentence = { tokens: string[]; en: string };
export type TrueFalse = { statement: string; isTrue: boolean; why: string };

export type StoryLesson = {
  level: StoryLevel;
  reviewStatus: "draft" | "approved";
  vocab: VocabItem[];
  grammar: GrammarPoint[];
  sentences: BuildSentence[];
  trueFalse: TrueFalse[];
  /** Explanations for STORY_QUESTIONS, same order. */
  explanations: string[];
};

export const STORY_LESSONS: Record<string, StoryLesson> = {
  "stone-lion": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "རི་མགོ", en: "mountain top", type: "noun", exampleBo: "ང་རི་མགོར་འགྲོ་གི་ཡིན།", exampleEn: "I am going to the mountain top." },
      { bo: "བུད་ཤིང", en: "firewood", type: "noun", exampleBo: "ངས་བུད་ཤིང་བཏུས་པ་ཡིན།", exampleEn: "I collected firewood." },
      { bo: "རྩམ་པ", en: "tsampa (roasted barley flour)", type: "noun", exampleBo: "ང་ཚོས་རྩམ་པ་ཟ་གི་ཡོད།", exampleEn: "We eat tsampa." },
      { bo: "རྡོའི་སེངྒེ", en: "stone lion", type: "noun", exampleBo: "རྡོའི་སེངྒེ་ཆེན་པོ་ཞིག་འདུག", exampleEn: "There is a big stone lion." },
      { bo: "དབུལ་པོ", en: "poor", type: "adjective", exampleBo: "མི་དེ་དབུལ་པོ་རེད།", exampleEn: "That man is poor." },
      { bo: "ཕྱུག་པོ", en: "rich", type: "adjective", exampleBo: "ཁྱིམ་མཚེས་ཕྱུག་པོ་རེད།", exampleEn: "The neighbour is rich." },
      { bo: "གསེར", en: "gold", type: "noun", exampleBo: "འདི་གསེར་རེད།", exampleEn: "This is gold." },
      { bo: "ཁུག་མ", en: "bag", type: "noun", exampleBo: "ཁུག་མ་གང་སོང་།", exampleEn: "The bag is full." },
      { bo: "ཉི་མ", en: "sun", type: "noun", exampleBo: "ཉི་མ་ཤར་སོང་།", exampleEn: "The sun has risen." },
      { bo: "ཁ་གདངས", en: "open (one's) mouth", type: "verb phrase", exampleBo: "ཁ་གདངས་རོགས།", exampleEn: "Please open your mouth." },
      { bo: "ངལ་གསོ", en: "rest", type: "noun / verb", exampleBo: "ང་ངལ་གསོ་བྱེད་ཀྱི་ཡིན།", exampleEn: "I will rest." },
      { bo: "སྙིང་རྗེ", en: "compassion", type: "noun", exampleBo: "ཁོང་ལ་སྙིང་རྗེ་ཆེན་པོ་ཡོད།", exampleEn: "He has great compassion." },
    ],
    grammar: [
      {
        title: "ནས་ — linking actions in sequence",
        explanation: "Put ནས་ after a verb to say “and then” or “after doing”. The first action finishes before the next one starts.",
        storyExample: "རི་མགོར་སོང་ནས་བུད་ཤིང་བཏུས",
        storyExampleEn: "He went to the mountain top and (then) collected firewood.",
        breakdown: [
          { part: "རི་མགོར་", meaning: "to the mountain top" },
          { part: "སོང་", meaning: "went" },
          { part: "ནས་", meaning: "and then / after" },
          { part: "བུད་ཤིང་བཏུས", meaning: "collected firewood" },
        ],
        examples: [
          { bo: "ཟ་མ་ཟོས་ནས་སློབ་གྲྭར་ཕྱིན།", en: "After eating, I went to school." },
          { bo: "ཁང་པར་ལོག་ནས་ཉལ་བ་ཡིན།", en: "I went back home and slept." },
        ],
        practice: { q: "Complete: ཟ་མ་ཟོས་ ____ སློབ་གྲྭར་ཕྱིན། (After eating, I went to school.)", answer: "ནས་", wrong: ["ནི་", "ཡང་", "ལ་"] },
      },
      {
        title: "Agentive ས / ཀྱིས — who does the action",
        explanation: "With action verbs, the doer takes the agentive particle. After a pronoun ending in a vowel it is just ས: ཁོ → ཁོས “he (did)”.",
        storyExample: "ཁོས་བུད་ཤིང་ཁུར་པོ་ཆེན་པོ་ཞིག་བཏུས",
        storyExampleEn: "He collected a huge load of firewood.",
        breakdown: [
          { part: "ཁོས་", meaning: "he (doer)" },
          { part: "བུད་ཤིང་ཁུར་པོ་", meaning: "load of firewood" },
          { part: "ཆེན་པོ་ཞིག་", meaning: "a big" },
          { part: "བཏུས", meaning: "collected" },
        ],
        examples: [
          { bo: "ངས་ཇ་བཏུང་།", en: "I drank tea." },
          { bo: "ཨ་མས་ཁ་ལག་བཟོས།", en: "Mother cooked food." },
        ],
        practice: { q: "Complete: ____ བུད་ཤིང་བཏུས། (He collected firewood.)", answer: "ཁོས་", wrong: ["ཁོ་", "ཁོ་ལ་", "ཁོའི་"] },
      },
    ],
    sentences: [
      { tokens: ["རི་བོ་ཞིག་གི་", "རྩ་ན་", "ཁྱིམ་ཚང་", "གཉིས་", "ཡོད།"], en: "Near a mountain there were two families." },
      { tokens: ["གཞན་", "དེ་", "ཕྱུག་པོ་", "ཡིན།"], en: "The other one was rich." },
      { tokens: ["ཡུད་ཙམ་གྱིས་", "ཁུག་མ་", "གང་", "སོང༌།"], en: "In a moment the bag was full." },
    ],
    trueFalse: [
      { statement: "The poor man rested beside the stone lion and ate his tsampa there.", isTrue: true, why: "After collecting firewood he rested next to the stone lion and ate his tsampa." },
      { statement: "The stone lion told him to keep his hand in its mouth after sunrise.", isTrue: false, why: "He had to pull his hand out before the sun rose, because the lion's mouth closes at sunrise." },
    ],
    explanations: [
      "Every day he went up the mountain to collect firewood and sold it to support his family.",
      "When he ate, he offered a little tsampa to the stone lion each time.",
      "Whatever he scooped from the lion's mouth was gold.",
      "The lion warned that its mouth would close when the sun rose.",
      "He said one bag would be enough for him to use all his life.",
      "The rich neighbour's greed ended badly, while the poor man's generosity was rewarded.",
    ],
  },

  "potala-palace": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "ཕོ་བྲང", en: "palace", type: "noun", exampleBo: "ཕོ་བྲང་དེ་ཆེན་པོ་འདུག", exampleEn: "That palace is big." },
      { bo: "གྲོང་ཁྱེར", en: "city", type: "noun", exampleBo: "ལྷ་ས་གྲོང་ཁྱེར་ཞིག་རེད།", exampleEn: "Lhasa is a city." },
      { bo: "ལྷ་ས", en: "Lhasa", type: "proper noun", exampleBo: "ང་ལྷ་སར་འགྲོ་གི་ཡིན།", exampleEn: "I am going to Lhasa." },
      { bo: "བཙན་པོ", en: "emperor, king", type: "noun", exampleBo: "བཙན་པོ་དེ་མཁས་པ་ཞིག་རེད།", exampleEn: "That king was wise." },
      { bo: "རྒྱལ་ས", en: "capital city", type: "noun", exampleBo: "རྒྱལ་ས་གང་ན་ཡོད།", exampleEn: "Where is the capital?" },
      { bo: "ཕོ་བྲང་དཀར་པོ", en: "the White Palace", type: "proper noun", exampleBo: "ཕོ་བྲང་དཀར་པོ་མཛེས་པོ་འདུག", exampleEn: "The White Palace is beautiful." },
      { bo: "ལོ་རྒྱུས", en: "history", type: "noun", exampleBo: "ང་ལོ་རྒྱུས་ལ་དགའ་པོ་ཡོད།", exampleEn: "I like history." },
      { bo: "གནའ་བོ", en: "ancient", type: "adjective", exampleBo: "འདི་གནའ་བོའི་ཁང་པ་རེད།", exampleEn: "This is an ancient building." },
      { bo: "ཕྱི་ལོ", en: "year (CE, Western calendar)", type: "noun", exampleBo: "ད་ལོ་ཕྱི་ལོ་ག་ཚོད་རེད།", exampleEn: "Which year (CE) is it this year?" },
      { bo: "སྒྲུབ་ཕུག", en: "meditation cave", type: "noun", exampleBo: "རི་ལ་སྒྲུབ་ཕུག་ཅིག་འདུག", exampleEn: "There is a meditation cave on the mountain." },
    ],
    grammar: [
      {
        title: "Genitive ཀྱི / གྱི / གི — “of”",
        explanation: "The genitive links two nouns like English “of” or “’s”. Its form depends on the last letter: ཀྱི after ད བ ས, གྱི after ན མ ར ལ, གི after ག ང.",
        storyExample: "བོད་ཀྱི་བཙན་པོ",
        storyExampleEn: "the king of Tibet",
        breakdown: [
          { part: "བོད་", meaning: "Tibet" },
          { part: "ཀྱི་", meaning: "of (after ད)" },
          { part: "བཙན་པོ", meaning: "king" },
        ],
        examples: [
          { bo: "སློབ་གྲྭའི་དགེ་རྒན།", en: "the school's teacher" },
          { bo: "ལྷ་སའི་ཕོ་བྲང་།", en: "the palace of Lhasa" },
        ],
        practice: { q: "Which genitive follows བོད (ending in ད)?", answer: "ཀྱི་", wrong: ["གྱི་", "གི་", "ཡི་"] },
      },
      {
        title: "ཞེས་ — “called” / quoting a name",
        explanation: "ཞེས་ (also ཅེས་, ཤེས་) marks a name or quoted words. ཞེས་པ means “the one called…”.",
        storyExample: "ཕོ་བྲང་དཀར་པོ་ཞེས་པ",
        storyExampleEn: "what is called the White Palace",
        breakdown: [
          { part: "ཕོ་བྲང་དཀར་པོ་", meaning: "White Palace" },
          { part: "ཞེས་པ", meaning: "(the one) called" },
        ],
        examples: [
          { bo: "བཀྲ་ཤིས་ཞེས་པའི་ཨ་ཅེ།", en: "the girl called Tashi" },
          { bo: "བོད་སྐད་དུ་ཇ་ཞེས་ཟེར།", en: "In Tibetan it is called ja." },
        ],
        practice: { q: "What does ཞེས་པ mark?", answer: "A name or quoted words", wrong: ["A past action", "A question", "A location"] },
      },
    ],
    sentences: [
      { tokens: ["བོད་སྐད་དུ་", "རི་བོ་གྲུ་འཛིན་", "ཞེས་", "ཟེར།"], en: "In Tibetan it is called Riwo Druzin (the mountain that holds a ship)." },
      { tokens: ["བོད་ཀྱི་", "རྒྱལ་ས་", "ཡར་ཀླུང་དུ་", "ཡོད།"], en: "Tibet's capital was in Yarlung." },
      { tokens: ["དམར་པོ་རིར་", "རྒྱལ་ས་", "སྤོས།"], en: "He moved the capital to Red Mountain." },
    ],
    trueFalse: [
      { statement: "The name “Potala” comes from Sanskrit.", isTrue: true, why: "The text says Potala is a word borrowed from Sanskrit." },
      { statement: "Tibet's capital was always in Lhasa.", isTrue: false, why: "The capital was first in Yarlung and was later moved to Red Mountain in Lhasa." },
    ],
    explanations: [
      "The Potala stands on Red Mountain in Lhasa.",
      "Songtsen Gampo built the White Palace on Red Mountain.",
      "The text dates the foundations of the Red Palace to 1645.",
      "The present palace has thirteen floors.",
      "From the Fifth Dalai Lama onwards it served as residence and seat of government.",
    ],
  },

  "wealth-of-nor": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "ནོར", en: "yak and dri cattle", type: "noun", exampleBo: "འབྲོག་པ་ལ་ནོར་མང་པོ་ཡོད།", exampleEn: "The nomads have many yaks." },
      { bo: "འབྲི", en: "dri (female yak)", type: "noun", exampleBo: "འབྲི་དེ་ནག་པོ་རེད།", exampleEn: "That dri is black." },
      { bo: "གཡག", en: "yak (male)", type: "noun", exampleBo: "གཡག་དེ་ཆེན་པོ་འདུག", exampleEn: "That yak is big." },
      { bo: "མཐོ་སྒང", en: "plateau, highland", type: "noun", exampleBo: "བོད་ནི་མཐོ་སྒང་ཞིག་རེད།", exampleEn: "Tibet is a plateau." },
      { bo: "རྭ་ཅོ", en: "horns", type: "noun", exampleBo: "གཡག་ལ་རྭ་ཅོ་རིང་པོ་ཡོད།", exampleEn: "The yak has long horns." },
      { bo: "རྔ་མ", en: "tail", type: "noun", exampleBo: "རྔ་མ་རིང་པོ་འདུག", exampleEn: "It has a long tail." },
      { bo: "ཁལ", en: "load (carried by an animal)", type: "noun", exampleBo: "གཡག་གིས་ཁལ་འཁྱེར་གྱི་ཡོད།", exampleEn: "The yak carries a load." },
      { bo: "འོ་མ", en: "milk", type: "noun", exampleBo: "ངས་འོ་མ་འཐུང་གི་ཡོད།", exampleEn: "I drink milk." },
      { bo: "མར", en: "butter", type: "noun", exampleBo: "བོད་ཇར་མར་དགོས།", exampleEn: "Tibetan tea needs butter." },
      { bo: "ལྕི་བ", en: "dried dung (fuel)", type: "noun", exampleBo: "ལྕི་བས་མེ་བཏང་།", exampleEn: "They lit a fire with dung." },
      { bo: "ས་ཞིང", en: "farmland, field", type: "noun", exampleBo: "ཁོང་ཚོར་ས་ཞིང་ཡོད།", exampleEn: "They have farmland." },
      { bo: "ཤ", en: "meat", type: "noun", exampleBo: "ང་ཤ་མི་ཟ།", exampleEn: "I don't eat meat." },
    ],
    grammar: [
      {
        title: "ནི་ — marking the topic",
        explanation: "ནི་ after a noun means “as for…”. It sets the topic, and the rest of the sentence says something about it.",
        storyExample: "ནོར་ནི་མདོ་དབུས་མཐོ་སྒང",
        storyExampleEn: "As for nor, (they live on) the plateau of Amdo, Kham and Ü…",
        breakdown: [
          { part: "ནོར་", meaning: "yak and dri" },
          { part: "ནི་", meaning: "as for (topic)" },
          { part: "མདོ་དབུས་མཐོ་སྒང", meaning: "the plateau of Do (Amdo/Kham) and Ü" },
        ],
        examples: [
          { bo: "ང་ནི་སློབ་ཕྲུག་ཡིན།", en: "As for me, I am a student." },
          { bo: "ཤ་ནི་རོ་བཅུད་ཆེ་བ།", en: "As for the meat, it is very nutritious." },
        ],
        practice: { q: "What does ནི་ do after a noun?", answer: "Marks it as the topic", wrong: ["Makes it plural", "Marks the past", "Means “not”"] },
      },
      {
        title: "དུ / ལ — at, in (location)",
        explanation: "La-don particles show where something is. དུ follows ན མ ར ལ ད and words ending in ག ང take ཏུ or དུ by rule; the meaning is “in / at”.",
        storyExample: "ས་ཁུལ་དུ་གནས་པ་ཡིན",
        storyExampleEn: "(they) live in the regions",
        breakdown: [
          { part: "ས་ཁུལ་", meaning: "region" },
          { part: "དུ་", meaning: "in" },
          { part: "གནས་པ་ཡིན", meaning: "live / dwell" },
        ],
        examples: [
          { bo: "ང་ལྷ་སར་སྡོད་ཀྱི་ཡོད།", en: "I live in Lhasa." },
          { bo: "ཁོ་ཁང་པའི་ནང་དུ་ཡོད།", en: "He is inside the house." },
        ],
        practice: { q: "In ས་ཁུལ་དུ་, what does དུ mean?", answer: "in / at", wrong: ["of", "and", "from"] },
      },
    ],
    sentences: [
      { tokens: ["མིག་དང་", "རྣ་", "ཡང་", "ཤིན་ཏུ་", "མཛེས།"], en: "Its eyes and ears are also very beautiful." },
      { tokens: ["འབྲི་ཡི་", "འོ་མ་ནི་", "རེག་བྱ་", "འཇམ་པ་དང་།"], en: "The dri's milk is smooth to the touch." },
      { tokens: ["ཤ་ནི་", "རོ་བཅུད་", "ཆེ་བ།"], en: "The meat is very nutritious." },
    ],
    trueFalse: [
      { statement: "Nor carry loads such as salt and grain between regions.", isTrue: true, why: "The text says nor carry salt from the north to Ü and grain from Ü to the north." },
      { statement: "Nothing from a nor is used after it dies.", isTrue: false, why: "Even after death its meat is eaten and its hide is made into shoes and other things." },
    ],
    explanations: [
      "Here “nor” means the dri and the yak.",
      "Because they carry loads across the plateau, nor are called its ships.",
      "Butter, yoghurt and cheese are all made from dri milk.",
      "Dried dung is burned as fuel.",
      "The proverb says the dark-haired animals depend on the grasslands.",
    ],
  },

  "audacious-uncle": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "མ་བུ", en: "mother and son", type: "noun", exampleBo: "མ་བུ་གཉིས་ཁང་པར་ཡོད།", exampleEn: "Mother and son are at home." },
      { bo: "ཨ་ཞང", en: "uncle (mother's brother)", type: "noun", exampleBo: "ངའི་ཨ་ཞང་ལྷ་སར་ཡོད།", exampleEn: "My uncle is in Lhasa." },
      { bo: "དངུལ", en: "money, silver", type: "noun", exampleBo: "ང་ལ་དངུལ་མེད།", exampleEn: "I have no money." },
      { bo: "གཡར", en: "borrow, lend", type: "verb", exampleBo: "དེབ་འདི་གཡར་རོགས།", exampleEn: "Please lend me this book." },
      { bo: "ལྷམ", en: "shoes", type: "noun", exampleBo: "ལྷམ་གསར་པ་གྱོན་སོང་།", exampleEn: "I put on new shoes." },
      { bo: "གོམ་པ", en: "step", type: "noun", exampleBo: "གོམ་པ་གཅིག་ཕྱིན།", exampleEn: "I took one step." },
      { bo: "གྱོན", en: "wear, put on", type: "verb", exampleBo: "ཕྱུ་པ་གྱོན་རོགས།", exampleEn: "Please put on your chuba." },
      { bo: "སེམས་སྡུག", en: "sad, sorrowful", type: "noun / adjective", exampleBo: "ཁོ་སེམས་སྡུག་པོ་འདུག", exampleEn: "He looks sad." },
      { bo: "ཚ་བོ", en: "nephew", type: "noun", exampleBo: "ཚ་བོ་སློབ་གྲྭར་འགྲོ་གི་འདུག", exampleEn: "The nephew goes to school." },
      { bo: "པུས་མོ", en: "knee", type: "noun", exampleBo: "པུས་མོ་ན་གི་འདུག", exampleEn: "My knee hurts." },
    ],
    grammar: [
      {
        title: "ཡོད་པ་རེད — “there was” in storytelling",
        explanation: "ཡོད་པ་རེད states existence as a general or reported fact. Stories use it to set the scene: “there once was…”.",
        storyExample: "མ་བུ་གཉིས་ཡོད་པ་རེད",
        storyExampleEn: "There were a mother and son.",
        breakdown: [
          { part: "མ་བུ་", meaning: "mother and son" },
          { part: "གཉིས་", meaning: "two (the pair)" },
          { part: "ཡོད་པ་རེད", meaning: "there were (reported)" },
        ],
        examples: [
          { bo: "གྲོང་གསེབ་ཅིག་ལ་རྒན་པོ་ཞིག་ཡོད་པ་རེད།", en: "In a village there was an old man." },
          { bo: "ཁོང་ལ་བུ་གསུམ་ཡོད་པ་རེད།", en: "He had three sons." },
        ],
        practice: { q: "Which ending sets the scene “there was…” in a story?", answer: "ཡོད་པ་རེད", wrong: ["ཡིན", "འགྲོ་གི་ཡིན", "མི་རུང་"] },
      },
      {
        title: "མི་རུང་ — “must not”",
        explanation: "Verb + མི་རུང་ means something is not allowed. The stone lion uses it to give the boy a warning.",
        storyExample: "འགྲོ་མི་རུང་",
        storyExampleEn: "(you) must not go",
        breakdown: [
          { part: "འགྲོ་", meaning: "go" },
          { part: "མི་རུང་", meaning: "is not allowed" },
        ],
        examples: [
          { bo: "འདིར་དུ་བ་འཐེན་མི་རུང་།", en: "You must not smoke here." },
          { bo: "སྐད་ཆ་ཤོད་མི་རུང་།", en: "You must not talk." },
        ],
        practice: { q: "What does verb + མི་རུང་ mean?", answer: "must not", wrong: ["want to", "already did", "can"] },
      },
    ],
    sentences: [
      { tokens: ["ཁྱིམ་ཚང་ཞིག་ལ་", "མ་བུ་", "གཉིས་", "ཡོད་པ་རེད།"], en: "In one family there were a mother and son." },
      { tokens: ["ལྷམ་འདི་", "གྱོན་ནས་", "གོམ་པ་", "གཅིག་ལས་", "ལྷག་", "འགྲོ་", "མི་རུང་།"], en: "Wearing these shoes, you must not go more than one step." },
      { tokens: ["ཁྱོད་", "སེམས་སྡུག་", "ཆེན་པོ་", "དེ་འདྲ་", "བྱེད་དོན་", "ཅི་ཡིན་ནམ"], en: "Why are you so very sad?" },
    ],
    trueFalse: [
      { statement: "The uncle lent the boy money straight away.", isTrue: false, why: "Instead of lending money, the uncle asked whether the mother had hidden gold and silver." },
      { statement: "Every step taken in the shoes turned the ground to gold.", isTrue: true, why: "Wherever he stepped, the ground became gold." },
    ],
    explanations: [
      "After his mother died, the boy went to his uncle to borrow a little money.",
      "The stone lion gave him a pair of shoes.",
      "The lion warned him not to go more than one step in them.",
      "The uncle kept running in the shoes until the gold piled into a mountain over him.",
      "By the next day the golden mountain had turned into red earth.",
    ],
  },

  "sunday-pondering": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "དགེ་རྒན", en: "teacher", type: "noun", exampleBo: "ངའི་དགེ་རྒན་བཟང་པོ་རེད།", exampleEn: "My teacher is good." },
      { bo: "སློབ་གྲྭ", en: "school", type: "noun", exampleBo: "ང་སློབ་གྲྭར་འགྲོ་གི་ཡིན།", exampleEn: "I go to school." },
      { bo: "ཟམ་པ", en: "bridge", type: "noun", exampleBo: "ཟམ་པ་རིང་པོ་འདུག", exampleEn: "The bridge is long." },
      { bo: "ཇ་ཁང", en: "tea house", type: "noun", exampleBo: "ང་ཚོ་ཇ་ཁང་ལ་འགྲོ།", exampleEn: "Let's go to the tea house." },
      { bo: "བརྙན་འཕྲིན", en: "television", type: "noun", exampleBo: "ཁོ་བརྙན་འཕྲིན་ལ་ལྟ་གི་འདུག", exampleEn: "He is watching television." },
      { bo: "ཟླ་བ", en: "moon", type: "noun", exampleBo: "དོ་དགོང་ཟླ་བ་ཆེན་པོ་འདུག", exampleEn: "Tonight the moon is big." },
      { bo: "གསར་འགྱུར", en: "news", type: "noun", exampleBo: "གསར་འགྱུར་གསར་པ་ཡོད་དམ།", exampleEn: "Is there any new news?" },
      { bo: "སྲུང་སྐར", en: "satellite", type: "noun", exampleBo: "སྲུང་སྐར་ནམ་མཁར་འཕུར་སོང་།", exampleEn: "The satellite flew into the sky." },
      { bo: "གཟའ་ཉི་མ", en: "Sunday", type: "noun", exampleBo: "གཟའ་ཉི་མ་ང་ངལ་གསོ་བྱེད།", exampleEn: "On Sunday I rest." },
      { bo: "ཉལ་ཁང", en: "bedroom, dormitory", type: "noun", exampleBo: "ང་ཉལ་ཁང་དུ་ལོག་ཡོད།", exampleEn: "I went back to my room." },
      { bo: "རྒྱ་གར་བ", en: "Indian (person)", type: "noun", exampleBo: "ཁོང་རྒྱ་གར་བ་རེད།", exampleEn: "He is Indian." },
    ],
    grammar: [
      {
        title: "བཞིན་ — “while (doing)”",
        explanation: "Verb + བཞིན་ shows an action happening at the same time as another: “while watching, they clapped”.",
        storyExample: "བརྙན་འཕྲིན་ལ་ལྟ་བཞིན",
        storyExampleEn: "while watching television",
        breakdown: [
          { part: "བརྙན་འཕྲིན་ལ་", meaning: "at the television" },
          { part: "ལྟ་", meaning: "watch" },
          { part: "བཞིན", meaning: "while" },
        ],
        examples: [
          { bo: "ཁོ་གླུ་ལེན་བཞིན་ལས་ཀ་བྱེད་ཀྱི་འདུག", en: "He works while singing." },
          { bo: "ཇ་འཐུང་བཞིན་དེབ་ཀློག་གི་ཡོད།", en: "I read while drinking tea." },
        ],
        practice: { q: "Verb + བཞིན་ means…", answer: "while doing", wrong: ["after doing", "must not do", "want to do"] },
      },
      {
        title: "ཐུབ་ — “can, be able to”",
        explanation: "Verb + ཐུབ་ expresses ability. ཐུབ་ཀྱི་ཡོད་པ་རེད means “are able to” as a general fact.",
        storyExample: "བྱེད་ཐུབ་ཀྱི་ཡོད་པ་རེད",
        storyExampleEn: "(people) are able to do (it)",
        breakdown: [
          { part: "བྱེད་", meaning: "do" },
          { part: "ཐུབ་", meaning: "can" },
          { part: "ཀྱི་ཡོད་པ་རེད", meaning: "(general present)" },
        ],
        examples: [
          { bo: "ངས་བོད་སྐད་ཤོད་ཐུབ་ཀྱི་ཡོད།", en: "I can speak Tibetan." },
          { bo: "ཁོས་ཡི་གེ་འབྲི་ཐུབ་ཀྱི་མི་འདུག", en: "He can't write." },
        ],
        practice: { q: "Which word adds “can” to a verb?", answer: "ཐུབ་", wrong: ["བཞིན་", "ནས་", "མི་རུང་"] },
      },
    ],
    sentences: [
      { tokens: ["ཁོང་ཚོར་", "ཧ་ཅང་", "ཡིད་ཚིམས་པའི་", "དོན་དག་ཅིག་", "བྱུང་ཡོད་", "ཤས་ཆེ།"], en: "Something very satisfying had probably happened to them." },
      { tokens: ["ང་རང་", "དགའ་སྤྲོ་", "སྐྱེས་བྱུང་།"], en: "I did feel joy." },
      { tokens: ["འཕུར་གྲུ་", "གཏོང་མཁན་", "དེ་", "ང་ཚོ་", "མ་རེད།"], en: "The ones sending the spacecraft are not us." },
    ],
    trueFalse: [
      { statement: "There was little traffic because it was a Sunday holiday.", isTrue: true, why: "The road was quiet because Sunday is a holiday and there were few cars." },
      { statement: "Gen Wangmo felt no joy at all about the news.", isTrue: false, why: "She said she did feel joy, but she would leap for joy only when Tibetans could do the same." },
    ],
    explanations: [
      "The writer walked across the bridge by the school with Gen Wangmo.",
      "An Indian satellite had reached the Moon and found water there.",
      "She was glad, but the people sending the spacecraft were not Tibetan.",
      "Thinking it over, the writer resolved to study both traditional and modern subjects well.",
    ],
  },

  "foolish-householder": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "ཁྱིམ་བདག", en: "householder", type: "noun", exampleBo: "ལུང་པ་ཞིག་ལ་ཁྱིམ་བདག་ཕྱུག་པོ་ཞིག་ཡོད།", exampleEn: "There was once a wealthy householder in a valley." },
      { bo: "ཕྱུག་པོ", en: "wealthy", type: "adjective", exampleBo: "ཁྱིམ་བདག་ཕྱུག་པོ་ཞིག", exampleEn: "a wealthy householder" },
      { bo: "རྐུན་མ", en: "thief", type: "noun", exampleBo: "རྐུན་མ་གཅིག་གིས་བོང་བུ་ཕྱིར་ཁྲིད་པ་དང་།", exampleEn: "One of the thieves led the donkey away." },
      { bo: "ཧམ་ཆེན", en: "greedy", type: "adjective", exampleBo: "རྐུན་མ་ཧམ་ཆེན་གཉིས", exampleEn: "two greedy thieves" },
      { bo: "བོང་བུ", en: "donkey", type: "noun", exampleBo: "བོང་བུ་དེ་བརྐུ་བར་འདོད་ནས།", exampleEn: "With the aim of stealing the donkey." },
      { bo: "འཇབས", en: "to sneak up", type: "verb", exampleBo: "ཁྱིམ་བདག་གི་རྗེས་སུ་འཇབས་ཏེ་ཕྱིན་པ་རེད།", exampleEn: "They stealthily snuck up behind the householder." },
      { bo: "མཐུར", en: "bridle", type: "noun", exampleBo: "རྐུན་མ་གཞན་དེས་བོང་བུའི་མགོ་ཡི་མཐུར་དེ་རང་གི་མགོ་ལ་གོན་ནས།", exampleEn: "The other thief took the donkey's bridle and put it on his own head." },
      { bo: "ཧད", en: "dumbstruck", type: "adjective", exampleBo: "རེ་ཞིག་ཧད་དེ་ལུས།", exampleEn: "He was momentarily dumbstruck." },
      { bo: "ཡ་མཚན", en: "taken aback", type: "expression", exampleBo: "ཁྱོད་ཡ་མཚན་དགོས་དོན་མེད།", exampleEn: "There is no point being taken aback." },
      { bo: "ནོར་འཁྲུལ", en: "mistake, misdeed", type: "noun", exampleBo: "ང་ལྷའི་ཡུལ་དུ་ནོར་འཁྲུལ་ཤོར་ཏེ།", exampleEn: "I committed a misdeed in the god realm." },
      { bo: "བརྒྱ་བྱིན", en: "Indra", type: "proper noun", exampleBo: "ལྷའི་དབང་པོ་བརྒྱ་བྱིན་གྱིས", exampleEn: "Indra, the Lord of the Gods." },
      { bo: "བཅུག", en: "to make, cause", type: "verb", exampleBo: "མི་ཡུལ་འདིར་བོང་བུའི་སྐྱེ་བ་ལེན་དུ་བཅུག་བྱུང་།", exampleEn: "He made me take rebirth as a donkey in this human realm." },
      { bo: "འཚོང་བཞིན", en: "to barter, be on sale", type: "verb phrase", exampleBo: "རང་གི་བོང་བུ་དེ་ཁྲོམ་རར་འཚོང་བཞིན་པ་མཐོང་བས།", exampleEn: "Seeing his own donkey on sale at the market." },
      { bo: "དངུལ་སྲང", en: "coins, silver srang", type: "noun", exampleBo: "འདིར་དངུལ་སྲང་ལྔ་བཅུ་ཐམ་པ་ཡོད་པས།", exampleEn: "I have here exactly 50 coins." },
      { bo: "ཁྲོམ", en: "market", type: "noun", exampleBo: "ཁྲོམ་ལ་ཕྱིན་པ་ན།", exampleEn: "When he went to the market." },
    ],
    grammar: [
      {
        title: "ནས་ — linking actions in sequence",
        explanation: "ནས་ connects one action with what follows. Here it links leading the donkey with travelling back towards home.",
        storyExample: "བུང་བུ་ཞིག་ཁྲིད་ནས་རང་ཡུལ་དུ་ལོག་ཡོང་བའི་ལམ་བར་དུ།",
        storyExampleEn: "Leading a donkey behind, he was on his way back to his home.",
        breakdown: [
          { part: "བུང་བུ་ཞིག་", meaning: "a donkey" },
          { part: "ཁྲིད་", meaning: "leading" },
          { part: "ནས་", meaning: "and / while linking actions" },
          { part: "རང་ཡུལ་དུ་ལོག་ཡོང་བའི་ལམ་བར་དུ།", meaning: "on the way back home" },
        ],
        examples: [
          { bo: "རྐུན་མ་གཞན་དེས་བོང་བུའི་མགོ་ཡི་མཐུར་དེ་རང་གི་མགོ་ལ་གོན་ནས།", en: "The other thief put the donkey's bridle on his own head." },
          { bo: "ད་སོང་ནས་ལུང་པ་སྐྱིད་པོ་ཞིག་ཏུ་འཚོ་བ་རོལ་ཤོག", en: "Now go and live your life in a happy land." },
        ],
        practice: { q: "Which particle links the actions in བུང་བུ་ཞིག་ཁྲིད་ནས་?", answer: "ནས་", wrong: ["ཞེས་", "དུ་", "ཀྱིས་"] },
      },
      {
        title: "ཞེས་ — marking quoted speech",
        explanation: "ཞེས་ comes after spoken or quoted words and before a verb such as “said”. It marks where the quotation ends.",
        storyExample: "དཀོན་མཆོག་གསུམ་པོས་མཁྱེན།  ཞེས་སྨྲས་ཏེ།",
        storyExampleEn: "“May the Three Jewels show compassion!” he uttered.",
        breakdown: [
          { part: "དཀོན་མཆོག་གསུམ་པོས་མཁྱེན།", meaning: "May the Three Jewels show compassion" },
          { part: "ཞེས་", meaning: "quotation marker" },
          { part: "སྨྲས་ཏེ།", meaning: "uttered" },
        ],
        examples: [
          { bo: "མི་ལུས་ཐོབ་པ་ཡིན།  ཞེས་བཤད།", en: "“I have attained a human form,” he explained." },
          { bo: "ཞེས་བསླབ་བྱ་བྱས་ཏེ་བཏང་ངོ་།  །", en: "He advised him in this way and let him go." },
        ],
        practice: { q: "What does ཞེས་ mark in this story?", answer: "The end of quoted speech", wrong: ["A location", "A donkey's owner", "A future action"] },
      },
    ],
    sentences: [
      { tokens: ["ལུང་པ་ཞིག་ལ་", "ཁྱིམ་བདག་", "ཕྱུག་པོ་", "ཞིག་", "ཡོད།"], en: "There was once a wealthy householder in a valley." },
      { tokens: ["རྐུན་མ་གཅིག་གིས་", "བོང་བུ་", "ཕྱིར་", "ཁྲིད་པ་དང་།"], en: "One of the thieves led the donkey away." },
      { tokens: ["དངུལ་སྲང་ལྔ་བཅུ་", "སྤྲད་དེ་", "བོང་བུ་", "ཕྱིར་", "ཉོས་སོ། །"], en: "He gave 50 coins and bought the donkey back." },
    ],
    trueFalse: [
      { statement: "The householder gave the thief 50 coins after hearing his explanation.", isTrue: true, why: "Believing the story, he gave the thief exactly 50 coins as compensation and let him go." },
      { statement: "At the market, the householder recognised his donkey and refused to buy it.", isTrue: false, why: "He recognised the donkey but paid another 50 coins to buy it back." },
    ],
    explanations: [
      "The two greedy thieves planned to steal the donkey that the householder was leading.",
      "One thief led the donkey away while the other put its bridle on his own head.",
      "The thief claimed that Indra had sent him into a donkey rebirth and that his purified misdeed allowed him to become human again.",
      "The householder believed him and gave him exactly 50 coins as compensation.",
      "He later saw his own donkey on sale and paid another 50 coins to buy it back.",
    ],
  },

  "porky-business": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "སྣེ་གདོང", en: "Naydong, a place in Southern Tibet", type: "proper noun", exampleBo: "ཉི་ཆོས་བཟང་པོས་སྣེ་གདོང་རྒྱལ་པོའི་ཕག་པ་རྒྱགས་ཤོས་དེ་ལྐོག་ཏུ་བསད་རྗེས།", exampleEn: "Nichö Zangpo secretly killed the fattest pig belonging to the King of Naydong." },
      { bo: "ནད་ཕོག", en: "to be struck down by illness", type: "verb phrase", exampleBo: "ཁྱེད་ཚང་གི་ཕག་པ་རྒྱགས་ཤོས་དེར་ནད་ཕོག་སྟེ་ཤི་འདུག", exampleEn: "The fattest of all your pigs was struck down with an illness and has died." },
      { bo: "ཕག་ཤ", en: "pork", type: "noun", exampleBo: "དེ་ནས་ཉི་ཆོས་བཟང་པོས་རྒྱལ་པོའི་བཀའ་བཞིན་ཕག་ཤ་ཁུར་ནས་ཁྲོམ་ལ་སོང་སྟེ།", exampleEn: "Then Nichö Zangpo took the load of pork to the market." },
      { bo: "རྒྱལ་པོ", en: "king", type: "noun", exampleBo: "ང་ནི་རྒྱལ་པོ་ཡིན་པས་ཤ་བཟའ་བ་ཡིན།", exampleEn: "I am the King, so of course I will eat the meat." },
      { bo: "ཉི་ཆོས་བཟང་པོ", en: "Nichö Zangpo", type: "proper noun", exampleBo: "ཉི་ཆོས་བཟང་པོ་དང་གཡོག་པོ་རྣམས་ཀྱིས་རོ་བཅུད་ལྡན་པའི་ཤ་ཁུ་འཐུང་བ་དང་།", exampleEn: "Nichö Zangpo and the servants drank the flavoursome and nutritious meat broth." },
      { bo: "ཁྲོམ", en: "market", type: "noun", exampleBo: "སྤུ་གཙང་མ་བཞར་ནས་ཤ་ཁྲོམ་ལ་འཚོང་དུ་སོང་།", exampleEn: "After shaving the hair cleanly, go and sell the meat at the market." },
      { bo: "ཁུ་བ", en: "broth", type: "noun", exampleBo: "ཁྱེད་ཀྱིས་ཤ་བཞེས་སམ།  ཡང་ན་ཁུ་བ་བཞེས་", exampleEn: "Will you partake of the meat or the broth?" },
      { bo: "སྟི་ག", en: "tiny pieces", type: "noun", exampleBo: "ཤ་སྟི་ག་གཅིག་ཀྱང་བཙོང་མ་ཐུབ་པ་རེད།", exampleEn: "He was unable to sell even one tiny piece of meat." },
      { bo: "ཕག་ཀོ", en: "pig's hide", type: "noun", exampleBo: "ཕག་ཀོ་དང་རུས་པ་ཙམ་མ་གཏོགས་ཤ་ཚང་མ་ནུར་ནས་ཤ་ཁུའི་ནང་དུ་བཞུར་འདུག", exampleEn: "Except for the pig's hide and bones, all the meat has melted into the broth." },
      { bo: "ལྡུར", en: "to become soft", type: "verb", exampleBo: "ཤ་ལྡུར་ཞིང་ནུར་ནས་ཀོ་བ་དང་རུས་པ་ཙམ་ལས་ལེན་རྒྱུ་མེད་པར་གྱུར།", exampleEn: "The meat became soft and fell away, leaving only hide and bones to be retrieved." },
      { bo: "བཞུར", en: "to melt", type: "verb", exampleBo: "ཤ་ཚང་མ་ནུར་ནས་ཤ་ཁུའི་ནང་དུ་བཞུར་འདུག", exampleEn: "All the meat has melted into the meat broth." },
      { bo: "རོ་བཅུད", en: "flavour and nutrition", type: "noun", exampleBo: "རོ་བཅུད་ལྡན་པའི་ཤ་ཁུ་འཐུང་བ་དང་།", exampleEn: "They drank the flavoursome and nutritious meat broth." },
      { bo: "མི་ཟ་ཀ་མེད་བྱུང", en: "had no option but to eat", type: "verb phrase", exampleBo: "རྒྱལ་པོ་ཅི་བྱ་མེད་པར་གྱུར་ནས་ཕག་ཀོ་བཙོས་མ་དེ་མི་ཟ་ཀ་མེད་བྱུང་།", exampleEn: "The King had no option but to eat that pig's cooked hide." },
      { bo: "ཤ་ཁུ", en: "meat broth", type: "noun", exampleBo: "དེ་རེས་ངས་ཤ་ཁུ་འཐུང་ཆོག", exampleEn: "This time, I'll drink the meat broth!" },
      { bo: "རྒྱུག་རྡུང", en: "corporal punishment", type: "noun", exampleBo: "ངན་པའི་ཞོར་ལ་རྒྱུག་རྡུང་། །", exampleEn: "From time spent with the evil comes corporal punishment!" },
    ],
    grammar: [
      {
        title: "ནས་ — linking actions in sequence",
        explanation: "ནས་ links one action with what follows. Here it connects carrying the pork with going to the market: “carrying the pork, he went…”",
        storyExample: "ཉི་ཆོས་བཟང་པོས་རྒྱལ་པོའི་བཀའ་བཞིན་ཕག་ཤ་ཁུར་ནས་ཁྲོམ་ལ་སོང་སྟེ།",
        storyExampleEn: "Following the king's instructions, Nichö Zangpo carried the pork and went to the market.",
        breakdown: [
          { part: "ཉི་ཆོས་བཟང་པོས་", meaning: "Nichö Zangpo (doer)" },
          { part: "རྒྱལ་པོའི་བཀའ་བཞིན་", meaning: "according to the king's instructions" },
          { part: "ཕག་ཤ་ཁུར་", meaning: "carried the pork" },
          { part: "ནས་", meaning: "and / then" },
          { part: "ཁྲོམ་ལ་སོང་སྟེ།", meaning: "went to the market" },
        ],
        examples: [
          { bo: "སྤུ་གཙང་མ་བཞར་ནས་ཤ་ཁྲོམ་ལ་འཚོང་དུ་སོང་།", en: "After shaving the hair cleanly, go and sell the meat at the market." },
          { bo: "དེ་ནས་ཉི་ཆོས་བཟང་པོས་ཕག་ཤ་ཁུར་ཡོང་ནས་ཉོ་མཁན་མེད་ལུགས་རྒྱལ་པོར་ཞིབ་ཕྲ་ཞུས་པས།", en: "Then Nichö Zangpo brought the pork back and explained in detail to the king that there were no buyers." },
        ],
        practice: { q: "Which particle links carrying the pork with going to the market?", answer: "ནས་", wrong: ["ཞེས་", "པས་", "ལགས་"] },
      },
      {
        title: "ཞེས་ — marking quoted speech",
        explanation: "ཞེས་ comes after quoted words and before a verb such as “said” or “called out”. It shows where the quotation ends.",
        storyExample: "ཕག་ནད་ཕོག་པའི་ཕག་ཤ་ཉོ་མཁན་ཨེ་ཡོད།” ཞེས་འབོད་བཞིན",
        storyExampleEn: "“Any buyers for pork from a pig struck down by illness?” he called out.",
        breakdown: [
          { part: "ཕག་ནད་ཕོག་པའི་ཕག་ཤ་ཉོ་མཁན་ཨེ་ཡོད།", meaning: "Any buyers for pork from a pig struck down by illness?" },
          { part: "ཞེས་", meaning: "quotation marker" },
          { part: "འབོད་བཞིན", meaning: "while calling out" },
        ],
        examples: [
          { bo: "ད་རོ་གང་དུ་གཡུག་དགོས་”ཞེས་ཞུས་པར།", en: "“Where should I throw the corpse?” he asked." },
          { bo: "འོ་ན་ཤ་ཁུ་ཁྱེར་ཤོག” ཅེས་ཟེར་བར།", en: "“Well then, bring me the meat broth!” he said." },
        ],
        practice: { q: "What does ཞེས་ mark in this story?", answer: "The end of quoted speech", wrong: ["A location", "A reason", "A future action"] },
      },
    ],
    sentences: [
      { tokens: ["ཕག་ནད་ཕོག་པའི་", "ཕག་ཤ་", "ཉོ་མཁན་", "ཨེ་ཡོད།"], en: "Any buyers for pork from a pig struck down by illness?" },
      { tokens: ["ང་ནི་", "རྒྱལ་པོ་", "ཡིན་པས་", "ཤ་", "བཟའ་བ་", "ཡིན།"], en: "I am the King, so of course I will eat the meat." },
      { tokens: ["དེ་རེས་", "ངས་", "ཤ་ཁུ་", "འཐུང་ཆོག"], en: "This time, I'll drink the meat broth!" },
    ],
    trueFalse: [
      { statement: "Nichö Zangpo sold all the pork at the market before sunset.", isTrue: false, why: "He spent all day calling out but could not sell even one tiny piece." },
      { statement: "On the second occasion, the servants ate the meat and the king received broth with little meaty flavour.", isTrue: true, why: "Nichö Zangpo removed the meat as soon as it was cooked and shared it among everybody." },
    ],
    explanations: [
      "The king ordered Nichö Zangpo to sell the meat and present all the proceeds without keeping a cut.",
      "Buyers stayed away because he announced that the pig had died after being struck down by illness.",
      "The king claimed the meat for himself and said the servants were worthy only of the broth.",
      "After the long cooking, the servants drank the nutritious broth and the king received the hide and bones.",
      "The king had already drunk none of the broth: the servants had finished it according to his own instructions, so he had to eat the cooked hide.",
      "Next time, Nichö Zangpo removed the meat as soon as it cooked; the servants ate it and the king received broth devoid of meaty flavour.",
    ],
  },

  "cat-master": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "བྱི་ལ", en: "cat", type: "noun", exampleBo: "བྱི་ལ་ན་སོ་རྒན་པའི་ཁར", exampleEn: "Besides being an aged cat" },
      { bo: "བྱི་བ", en: "mouse", type: "noun", exampleBo: "བྱི་བ་ཚོས་སྐད་ཆ་དེ་བདེན་པར་བསམས་ཏེ།", exampleEn: "The mice believed those words." },
      { bo: "མགོ་བསྐོར", en: "to deceive", type: "verb", exampleBo: "འང་གུ་རྣམས་མགོ་བསྐོར་ནས་བཟས་པའི་རྗེས།", exampleEn: "After deceiving the pigeons and eating them." },
      { bo: "ཕྲེང་བ", en: "mala, prayer beads", type: "noun", exampleBo: "དགེ་སློང་གི་ཕྲེང་བ་སྐེ་ལ་གྱོན་ནས", exampleEn: "Wearing the monk’s prayer beads around his neck." },
      { bo: "དགེ་བསྙེན་གྱི་སྡོམ་པ", en: "upasaka vows (five lay vows, including abandoning killing)", type: "noun phrase", exampleBo: "དགེ་བསྙེན་གྱི་སྡོམ་པ་ཞུས", exampleEn: "Received upasaka vows." },
      { bo: "བྲུན", en: "excrement (the supplied glossary says bird’s excrement; here, the cat’s)", type: "noun", exampleBo: "བྱི་ལའི་བྲུན་ལ་བརྟགས་པར།", exampleEn: "On examining the cat’s excrement." },
      { bo: "ཧོན་འཐོར", en: "to be shocked", type: "verb", exampleBo: "ཐམས་ཅད་ཧ་ལས་ཤིང་ཧོན་འཐོར་ནས།", exampleEn: "Everyone was astonished and shocked." },
      { bo: "དྲིལ་ཆུང", en: "small bell", type: "noun", exampleBo: "དྲིལ་ཆུང་ཞིག་ཕུལ་ཏེ་སྐེ་ལ་བཏགས་པ་རེད།", exampleEn: "They offered a small bell and fastened it around his neck." },
      { bo: "ངག་འཇམ་པོའི་ངང", en: "with a soft, melodious voice", type: "adverbial phrase", exampleBo: "སྐད་ངག་འཇམ་པོའི་ངང་ཆོས་བཤད་ཁུལ་བྱས།", exampleEn: "He pretended to teach the Dharma with a soft, melodious voice." },
    ],
    grammar: [
      {
        title: "ནས་ — linking actions in sequence",
        explanation: "ནས་ links an action to what follows. Here, catching a mouse is followed by eating it.",
        storyExample: "ཕྱི་མ་གང་ཡིན་པ་དེ་བཟུང་ནས་བཟས།",
        storyExampleEn: "He caught whichever mouse was last and ate it.",
        breakdown: [
          { part: "ཕྱི་མ་གང་ཡིན་པ་དེ་", meaning: "whichever was last" },
          { part: "བཟུང་", meaning: "caught" },
          { part: "ནས་", meaning: "and then" },
          { part: "བཟས།", meaning: "ate" },
        ],
        examples: [
          { bo: "མགོ་བསྐོར་ནས་བཟས་པའི་རྗེས།", en: "After deceiving them and eating them." },
          { bo: "དྲིལ་ཆུང་ཞིག་ཕུལ་ཏེ་སྐེ་ལ་བཏགས་པ་རེད།", en: "They offered a small bell and fastened it around his neck (here ཏེ་ also links actions)." },
        ],
        practice: { q: "Which particle links catching the mouse with eating it?", answer: "ནས་", wrong: ["ལ་", "ཀྱིས་", "ཡང་"] },
      },
      {
        title: "མི་དགོས་ — “do not need to”",
        explanation: "After a verb, མི་དགོས་ expresses lack of necessity. The cat uses it to reassure the mice that they need not fear him.",
        storyExample: "ཁྱེད་རྣམས་ང་ལ་སྐྲག་མི་དགོས།",
        storyExampleEn: "All of you need not be afraid of me.",
        breakdown: [
          { part: "ཁྱེད་རྣམས་", meaning: "all of you" },
          { part: "ང་ལ་", meaning: "of me / towards me" },
          { part: "སྐྲག་", meaning: "be afraid" },
          { part: "མི་དགོས།", meaning: "do not need to" },
        ],
        examples: [
          { bo: "ཁྱེད་རྣམས་ང་ལ་སྐྲག་མི་དགོས།", en: "You all need not be afraid of me." },
          { bo: "ད་ནི་ཅི་ཞིག་བྱ་དགོས་སམ", en: "What do we need to do now? (The positive form དགོས་ expresses necessity.)" },
        ],
        practice: { q: "What does སྐྲག་མི་དགོས་ mean?", answer: "Do not need to be afraid", wrong: ["Must be afraid", "Have already run away", "Cannot teach"] },
      },
    ],
    sentences: [
      { tokens: ["ཁྱེད་རྣམས་", "ང་ལ་", "སྐྲག་", "མི་དགོས།"], en: "All of you need not be afraid of me." },
      { tokens: ["ཕྱི་མ་གང་ཡིན་པ་དེ་", "བཟུང་ནས་", "བཟས།"], en: "He caught whichever was last and ate it." },
      { tokens: ["ང་ལ་", "ཐབས་ཤིག་", "ཡོད"], en: "I have a plan." },
    ],
    trueFalse: [
      { statement: "The cat became fatter while the number of mice decreased.", isTrue: true, why: "He ate the last mouse to leave after each teaching." },
      { statement: "Raphen immediately told the cat that he knew the truth.", isTrue: false, why: "He pretended not to know and asked the cat what he ate." },
    ],
    explanations: [
      "The cat was aged and had lost his tail when the monk caught him stealing the mala.",
      "He claimed to have received the five lay vows and to have abandoned meat.",
      "After teaching, he caught and ate whichever mouse was the last to leave.",
      "Raphen examined the cat’s excrement and found mouse bones and fur.",
      "They offered a small bell as a gift and fastened it around the cat’s neck.",
      "The bell rang as the cat caught a mouse, making everyone turn around and see what he was doing.",
    ],
  },

  "nomad-jargon": {
    level: "B1",
    reviewStatus: "draft",
    vocab: [
      { bo: "འདོ་བ", en: "honorific or affectionate name for horse", type: "affectionate name", exampleBo: "འདོ་བ་རྟ་ལ་རྔ་རྔོག་དང་། །", exampleEn: "Horses have manes and tails." },
      { bo: "ནག་ཆུང", en: "affectionate name for yak and other dark-haired domestic animals", type: "affectionate name", exampleBo: "ནག་ཆུང་ནོར་ལ་ཁུལ་རྩི་དང་། །", exampleEn: "Dark-haired cattle have soft and coarse hair." },
      { bo: "ནོར", en: "yaks and other dark-haired domestic animals", type: "noun", exampleBo: "ནག་ཆུང་ནོར་ལ་ཁུལ་རྩི་དང་། །", exampleEn: "Dark-haired cattle have soft and coarse hair." },
      { bo: "ཕྱུགས་ལས", en: "pastoral or farming work", type: "noun", exampleBo: "ཕྱུགས་ལས།", exampleEn: "Pastoral work." },
      { bo: "ཡོ་ཆས", en: "tools", type: "noun", exampleBo: "ཡོ་ཆས།", exampleEn: "Tools of the trade." },
      { bo: "རྩྭ་ཆུ", en: "grass and water", type: "noun", exampleBo: "རྩྭ་ཆུ་དྲོད་གྲང་ལ་བརྟེན་ནས། །", exampleEn: "Depending on grass, water and temperature." },
      { bo: "རྩམ་པ", en: "tsampa (roasted barley flour)", type: "noun", exampleBo: "མར་ཆུར་རྩམ་པ་མོག་མོག་ཞོ།  །", exampleEn: "Butter, cheese, tsampa, dumplings and yoghurt." },
      { bo: "མོག་མོག", en: "dumplings", type: "noun", exampleBo: "མར་ཆུར་རྩམ་པ་མོག་མོག་ཞོ།  །", exampleEn: "Butter, cheese, tsampa, dumplings and yoghurt." },
      { bo: "ཞོ", en: "yoghurt", type: "noun", exampleBo: "མར་ཆུར་རྩམ་པ་མོག་མོག་ཞོ།  །", exampleEn: "Butter, cheese, tsampa, dumplings and yoghurt." },
      { bo: "གྲོ་མ", en: "wild sweet potatoes", type: "noun", exampleBo: "ཆུར་ཐུད་གྲོ་མ་ཤ་ཚལ་ཞིམ།  །", exampleEn: "Sweet cheese, wild sweet potatoes, meat and vegetables are delicious." },
    ],
    grammar: [
      {
        title: "ལ་བརྟེན་ནས་ — “depending on”",
        explanation: "In this verse, ལ་བརྟེན་ནས་ introduces the conditions on which pastoral work depends: grass, water, and temperature.",
        storyExample: "རྩྭ་ཆུ་དྲོད་གྲང་ལ་བརྟེན་ནས། །",
        storyExampleEn: "Depending upon the grass, water, and the temperature.",
        breakdown: [
          { part: "རྩྭ་ཆུ་", meaning: "grass and water" },
          { part: "དྲོད་གྲང་", meaning: "warmth and cold / temperature" },
          { part: "ལ་བརྟེན་ནས།", meaning: "depending on" },
        ],
        examples: [
          { bo: "རྩྭ་ཆུ་དྲོད་གྲང་ལ་བརྟེན་ནས། །", en: "Depending upon grass, water and temperature." },
        ],
        practice: { q: "What does ལ་བརྟེན་ནས་ mean in the opening verse?", answer: "Depending on", wrong: ["Far away from", "Without any", "Despite forgetting"] },
      },
      {
        title: "དང་ — joining items in a list",
        explanation: "དང་ joins nouns or listed items with the meaning “and”. The poem uses it when naming seasons and parts of animals.",
        storyExample: "དཔྱིད་ས་དབྱར་ས་སྟོན་ས་དང་། །",
        storyExampleEn: "Spring pastures, summer pastures, autumn pastures and…",
        breakdown: [
          { part: "དཔྱིད་ས་", meaning: "spring pasture" },
          { part: "དབྱར་ས་", meaning: "summer pasture" },
          { part: "སྟོན་ས་", meaning: "autumn pasture" },
          { part: "དང་།", meaning: "and" },
        ],
        examples: [
          { bo: "འདོ་བ་རྟ་ལ་རྔ་རྔོག་དང་། །", en: "Horses have tails and manes." },
          { bo: "གཡང་དཀར་ལུག་ལ་བལ་དང་གྲ །", en: "Snow-white sheep have wool and hair." },
        ],
        practice: { q: "What does དང་ do in the list of pastures?", answer: "Joins listed items with “and”", wrong: ["Denies their existence", "Marks a question", "Means “only”"] },
      },
    ],
    sentences: [
      { tokens: ["རྩྭ་ཆུ་", "དྲོད་གྲང་", "ལ་བརྟེན་ནས། །"], en: "Depending upon grass, water and temperature." },
      { tokens: ["དཔྱིད་ས་", "དབྱར་ས་", "སྟོན་ས་", "དང་། །"], en: "Spring pastures, summer pastures, autumn pastures and…" },
      { tokens: ["མར་ཆུར་", "རྩམ་པ་", "མོག་མོག་", "ཞོ།  །"], en: "Butter, cheese, tsampa, dumplings and yoghurt." },
    ],
    trueFalse: [
      { statement: "Pastoral work involves moving tents between seasonal pastures.", isTrue: true, why: "The opening section describes moving tents between spring, summer, autumn and winter pastures." },
      { statement: "The tools section lists only food.", isTrue: false, why: "It lists tent equipment, bags, horse tack, a milking bucket and a lasso; food has a separate section." },
    ],
    explanations: [
      "The opening verse links pastoral work to grass, water and temperature.",
      "It names spring, summer, autumn and winter pastures.",
      "The supplied glossary gives dowa as an honorific or affectionate name for a horse.",
      "The cattle section lists coarse hair, soft hair, tail and mane.",
      "The English translation explicitly names a black yak-hair tent.",
      "The final section lists these foods alongside sweet cheese, wild sweet potatoes, meat and vegetables.",
    ],
  },
};

const EMPTY_LESSON: StoryLesson = {
  level: "B1",
  reviewStatus: "draft",
  vocab: [],
  grammar: [],
  sentences: [],
  trueFalse: [],
  explanations: [],
};

/** Any story without authored material still gets the same lesson template. */
export function getLesson(slug: string): StoryLesson {
  return STORY_LESSONS[slug] ?? EMPTY_LESSON;
}

export function vocabKey(slug: string, bo: string): string {
  return `${slug}::${bo}`;
}

// === AUTO-GENERATED STORY VOCAB AUDIO MAP START ===
export const STORY_VOCAB_AUDIO_MAP: Record<string, string> = {
  "stone-lion::རི་མགོ": "story-vocab/stone-lion__01.mp3",
  "stone-lion::བུད་ཤིང": "story-vocab/stone-lion__02.mp3",
  "stone-lion::རྩམ་པ": "story-vocab/stone-lion__03.mp3",
  "stone-lion::རྡོའི་སེངྒེ": "story-vocab/stone-lion__04.mp3",
  "stone-lion::དབུལ་པོ": "story-vocab/stone-lion__05.mp3",
  "stone-lion::ཕྱུག་པོ": "story-vocab/stone-lion__06.mp3",
  "stone-lion::གསེར": "story-vocab/stone-lion__07.mp3",
  "stone-lion::ཁུག་མ": "story-vocab/stone-lion__08.mp3",
  "stone-lion::ཉི་མ": "story-vocab/stone-lion__09.mp3",
  "stone-lion::ཁ་གདངས": "story-vocab/stone-lion__10.mp3",
  "stone-lion::ངལ་གསོ": "story-vocab/stone-lion__11.mp3",
  "stone-lion::སྙིང་རྗེ": "story-vocab/stone-lion__12.mp3",
  "potala-palace::ཕོ་བྲང": "story-vocab/potala-palace__01.mp3",
  "potala-palace::གྲོང་ཁྱེར": "story-vocab/potala-palace__02.mp3",
  "potala-palace::ལྷ་ས": "story-vocab/potala-palace__03.mp3",
  "potala-palace::བཙན་པོ": "story-vocab/potala-palace__04.mp3",
  "potala-palace::རྒྱལ་ས": "story-vocab/potala-palace__05.mp3",
  "potala-palace::ཕོ་བྲང་དཀར་པོ": "story-vocab/potala-palace__06.mp3",
  "potala-palace::ལོ་རྒྱུས": "story-vocab/potala-palace__07.mp3",
  "potala-palace::གནའ་བོ": "story-vocab/potala-palace__08.mp3",
  "potala-palace::ཕྱི་ལོ": "story-vocab/potala-palace__09.mp3",
  "potala-palace::སྒྲུབ་ཕུག": "story-vocab/potala-palace__10.mp3",
  "wealth-of-nor::ནོར": "story-vocab/wealth-of-nor__01.mp3",
  "wealth-of-nor::འབྲི": "story-vocab/wealth-of-nor__02.mp3",
  "wealth-of-nor::གཡག": "story-vocab/wealth-of-nor__03.mp3",
  "wealth-of-nor::མཐོ་སྒང": "story-vocab/wealth-of-nor__04.mp3",
  "wealth-of-nor::རྭ་ཅོ": "story-vocab/wealth-of-nor__05.mp3",
  "wealth-of-nor::རྔ་མ": "story-vocab/wealth-of-nor__06.mp3",
  "wealth-of-nor::ཁལ": "story-vocab/wealth-of-nor__07.mp3",
  "wealth-of-nor::འོ་མ": "story-vocab/wealth-of-nor__08.mp3",
  "wealth-of-nor::མར": "story-vocab/wealth-of-nor__09.mp3",
  "wealth-of-nor::ལྕི་བ": "story-vocab/wealth-of-nor__10.mp3",
  "wealth-of-nor::ས་ཞིང": "story-vocab/wealth-of-nor__11.mp3",
  "wealth-of-nor::ཤ": "story-vocab/wealth-of-nor__12.mp3",
  "audacious-uncle::མ་བུ": "story-vocab/audacious-uncle__01.mp3",
  "audacious-uncle::ཨ་ཞང": "story-vocab/audacious-uncle__02.mp3",
  "audacious-uncle::དངུལ": "story-vocab/audacious-uncle__03.mp3",
  "audacious-uncle::གཡར": "story-vocab/audacious-uncle__04.mp3",
  "audacious-uncle::ལྷམ": "story-vocab/audacious-uncle__05.mp3",
  "audacious-uncle::གོམ་པ": "story-vocab/audacious-uncle__06.mp3",
  "audacious-uncle::གྱོན": "story-vocab/audacious-uncle__07.mp3",
  "audacious-uncle::སེམས་སྡུག": "story-vocab/audacious-uncle__08.mp3",
  "audacious-uncle::ཚ་བོ": "story-vocab/audacious-uncle__09.mp3",
  "audacious-uncle::པུས་མོ": "story-vocab/audacious-uncle__10.mp3",
  "sunday-pondering::དགེ་རྒན": "story-vocab/sunday-pondering__01.mp3",
  "sunday-pondering::སློབ་གྲྭ": "story-vocab/sunday-pondering__02.mp3",
  "sunday-pondering::ཟམ་པ": "story-vocab/sunday-pondering__03.mp3",
  "sunday-pondering::ཇ་ཁང": "story-vocab/sunday-pondering__04.mp3",
  "sunday-pondering::བརྙན་འཕྲིན": "story-vocab/sunday-pondering__05.mp3",
  "sunday-pondering::ཟླ་བ": "story-vocab/sunday-pondering__06.mp3",
  "sunday-pondering::གསར་འགྱུར": "story-vocab/sunday-pondering__07.mp3",
  "sunday-pondering::སྲུང་སྐར": "story-vocab/sunday-pondering__08.mp3",
  "sunday-pondering::གཟའ་ཉི་མ": "story-vocab/sunday-pondering__09.mp3",
  "sunday-pondering::ཉལ་ཁང": "story-vocab/sunday-pondering__10.mp3",
  "sunday-pondering::རྒྱ་གར་བ": "story-vocab/sunday-pondering__11.mp3",
  "foolish-householder::ཁྱིམ་བདག": "story-vocab/foolish-householder__01.mp3",
  "foolish-householder::ཕྱུག་པོ": "story-vocab/foolish-householder__02.mp3",
  "foolish-householder::རྐུན་མ": "story-vocab/foolish-householder__03.mp3",
  "foolish-householder::ཧམ་ཆེན": "story-vocab/foolish-householder__04.mp3",
  "foolish-householder::བོང་བུ": "story-vocab/foolish-householder__05.mp3",
  "foolish-householder::འཇབས": "story-vocab/foolish-householder__06.mp3",
  "foolish-householder::མཐུར": "story-vocab/foolish-householder__07.mp3",
  "foolish-householder::ཧད": "story-vocab/foolish-householder__08.mp3",
  "foolish-householder::ཡ་མཚན": "story-vocab/foolish-householder__09.mp3",
  "foolish-householder::ནོར་འཁྲུལ": "story-vocab/foolish-householder__10.mp3",
  "foolish-householder::བརྒྱ་བྱིན": "story-vocab/foolish-householder__11.mp3",
  "foolish-householder::བཅུག": "story-vocab/foolish-householder__12.mp3",
  "foolish-householder::འཚོང་བཞིན": "story-vocab/foolish-householder__13.mp3",
  "foolish-householder::དངུལ་སྲང": "story-vocab/foolish-householder__14.mp3",
  "foolish-householder::ཁྲོམ": "story-vocab/foolish-householder__15.mp3",
  "porky-business::སྣེ་གདོང": "story-vocab/porky-business__01.mp3",
  "porky-business::ནད་ཕོག": "story-vocab/porky-business__02.mp3",
  "porky-business::ཕག་ཤ": "story-vocab/porky-business__03.mp3",
  "porky-business::རྒྱལ་པོ": "story-vocab/porky-business__04.mp3",
  "porky-business::ཉི་ཆོས་བཟང་པོ": "story-vocab/porky-business__05.mp3",
  "porky-business::ཁྲོམ": "story-vocab/porky-business__06.mp3",
  "porky-business::ཁུ་བ": "story-vocab/porky-business__07.mp3",
  "porky-business::སྟི་ག": "story-vocab/porky-business__08.mp3",
  "porky-business::ཕག་ཀོ": "story-vocab/porky-business__09.mp3",
  "porky-business::ལྡུར": "story-vocab/porky-business__10.mp3",
  "porky-business::བཞུར": "story-vocab/porky-business__11.mp3",
  "porky-business::རོ་བཅུད": "story-vocab/porky-business__12.mp3",
  "porky-business::མི་ཟ་ཀ་མེད་བྱུང": "story-vocab/porky-business__13.mp3",
  "porky-business::ཤ་ཁུ": "story-vocab/porky-business__14.mp3",
  "porky-business::རྒྱུག་རྡུང": "story-vocab/porky-business__15.mp3",
  "cat-master::བྱི་ལ": "story-vocab/cat-master__01.mp3",
  "cat-master::བྱི་བ": "story-vocab/cat-master__02.mp3",
  "cat-master::མགོ་བསྐོར": "story-vocab/cat-master__03.mp3",
  "cat-master::ཕྲེང་བ": "story-vocab/cat-master__04.mp3",
  "cat-master::དགེ་བསྙེན་གྱི་སྡོམ་པ": "story-vocab/cat-master__05.mp3",
  "cat-master::བྲུན": "story-vocab/cat-master__06.mp3",
  "cat-master::ཧོན་འཐོར": "story-vocab/cat-master__07.mp3",
  "cat-master::དྲིལ་ཆུང": "story-vocab/cat-master__08.mp3",
  "cat-master::ངག་འཇམ་པོའི་ངང": "story-vocab/cat-master__09.mp3",
  "nomad-jargon::འདོ་བ": "story-vocab/nomad-jargon__01.mp3",
  "nomad-jargon::ནག་ཆུང": "story-vocab/nomad-jargon__02.mp3",
  "nomad-jargon::ནོར": "story-vocab/nomad-jargon__03.mp3",
  "nomad-jargon::ཕྱུགས་ལས": "story-vocab/nomad-jargon__04.mp3",
  "nomad-jargon::ཡོ་ཆས": "story-vocab/nomad-jargon__05.mp3",
  "nomad-jargon::རྩྭ་ཆུ": "story-vocab/nomad-jargon__06.mp3",
  "nomad-jargon::རྩམ་པ": "story-vocab/nomad-jargon__07.mp3",
  "nomad-jargon::མོག་མོག": "story-vocab/nomad-jargon__08.mp3",
  "nomad-jargon::ཞོ": "story-vocab/nomad-jargon__09.mp3",
  "nomad-jargon::གྲོ་མ": "story-vocab/nomad-jargon__10.mp3",
};

export function getStoryVocabAudioByKey(key: string): string | null {
  const file = STORY_VOCAB_AUDIO_MAP[key];
  return file && file.trim().length > 0 ? file.trim() : null;
}

export function getStoryVocabAudio(slug: string, bo: string): string | null {
  return getStoryVocabAudioByKey(vocabKey(slug, bo));
}
// === AUTO-GENERATED STORY VOCAB AUDIO MAP END ===
