// app/data/phrases.ts
// Complete 148 Spoken Tibetan Phrases across 17 everyday & cultural topics.
// Phonetics standardized: spoken ཞ -> Zh/zh, spoken root ག -> G/g, aspirated ཁ -> Kh/kh.

export type PhraseLevel = "Beginner 2" | "Pre-Intermediate";

export const PHRASE_LEVELS: readonly PhraseLevel[] = [
  "Beginner 2",
  "Pre-Intermediate",
] as const;

export interface TibetanPhrase {
  id: string;
  tibetan: string;
  pronunciation: string;
  english: string;
  note: string;
}

export interface PhraseGroup {
  id: string;
  level: PhraseLevel;
  title: string;
  titleTibetan: string;
  description: string;
  phrases: TibetanPhrase[];
}

const phrase = (
  group: string,
  number: number,
  tibetan: string,
  pronunciation: string,
  english: string,
  note: string
): TibetanPhrase => ({
  id: `${group}-${String(number).padStart(2, "0")}`,
  tibetan,
  pronunciation,
  english,
  note,
});

/**
 * Native phrase audio map keyed by phrase `id` -> path relative to `/sounds/`.
 * Example once recordings are placed in `public/sounds/phrases/`:
 *   "greetings-01": "phrases/greetings-01.wav",
 *
 * When a phrase id is not yet present here:
 *  - Learn view displays a subtle muted speaker state ("Native audio coming soon").
 *  - Exercises automatically fall back any "listen" prompt to "match" or "translate".
 * As soon as entries are added below, native playback and listening questions activate automatically.
 */
export const PHRASE_AUDIO_MAP: Record<string, string> = {
  "greetings-01": "phrases/greetings-01.mp3",
  "greetings-02": "phrases/greetings-02.mp3",
  "greetings-03": "phrases/greetings-03.mp3",
  "greetings-04": "phrases/greetings-04.mp3",
  "greetings-05": "phrases/greetings-05.mp3",
  "greetings-06": "phrases/greetings-06.mp3",
  "greetings-07": "phrases/greetings-07.mp3",
  "greetings-08": "phrases/greetings-08.mp3",
  "greetings-09": "phrases/greetings-09.mp3",
  "introductions-01": "phrases/introductions-01.mp3",
  "introductions-02": "phrases/introductions-02.mp3",
  "introductions-03": "phrases/introductions-03.mp3",
  "introductions-04": "phrases/introductions-04.mp3",
  "introductions-05": "phrases/introductions-05.mp3",
  "introductions-06": "phrases/introductions-06.mp3",
  "introductions-07": "phrases/introductions-07.mp3",
  "introductions-08": "phrases/introductions-08.mp3",
  "introductions-09": "phrases/introductions-09.mp3",
  "eating-01": "phrases/eating-01.mp3",
  "eating-02": "phrases/eating-02.mp3",
  "eating-03": "phrases/eating-03.mp3",
  "eating-04": "phrases/eating-04.mp3",
  "eating-05": "phrases/eating-05.mp3",
  "eating-06": "phrases/eating-06.mp3",
  "eating-07": "phrases/eating-07.mp3",
  "eating-08": "phrases/eating-08.mp3",
  "shopping-01": "phrases/shopping-01.mp3",
  "shopping-02": "phrases/shopping-02.mp3",
  "shopping-03": "phrases/shopping-03.mp3",
  "shopping-04": "phrases/shopping-04.mp3",
  "shopping-05": "phrases/shopping-05.mp3",
  "shopping-06": "phrases/shopping-06.mp3",
  "shopping-07": "phrases/shopping-07.mp3",
  "shopping-08": "phrases/shopping-08.mp3",
  "directions-01": "phrases/directions-01.mp3",
  "directions-02": "phrases/directions-02.mp3",
  "directions-03": "phrases/directions-03.mp3",
  "directions-04": "phrases/directions-04.mp3",
  "directions-05": "phrases/directions-05.mp3",
  "directions-06": "phrases/directions-06.mp3",
  "directions-07": "phrases/directions-07.mp3",
  "directions-08": "phrases/directions-08.mp3",
  "monastery-01": "phrases/monastery-01.mp3",
  "monastery-02": "phrases/monastery-02.mp3",
  "monastery-03": "phrases/monastery-03.mp3",
  "monastery-04": "phrases/monastery-04.mp3",
  "monastery-05": "phrases/monastery-05.mp3",
  "monastery-06": "phrases/monastery-06.mp3",
  "monastery-07": "phrases/monastery-07.mp3",
  "monastery-08": "phrases/monastery-08.mp3",
  "monastery-09": "phrases/monastery-09.mp3",
  "plans-01": "phrases/plans-01.mp3",
  "plans-02": "phrases/plans-02.mp3",
  "plans-03": "phrases/plans-03.mp3",
  "plans-04": "phrases/plans-04.mp3",
  "plans-05": "phrases/plans-05.mp3",
  "plans-06": "phrases/plans-06.mp3",
  "plans-07": "phrases/plans-07.mp3",
  "plans-08": "phrases/plans-08.mp3",
  "plans-09": "phrases/plans-09.mp3",
  "weather-01": "phrases/weather-01.mp3",
  "weather-02": "phrases/weather-02.mp3",
  "weather-03": "phrases/weather-03.mp3",
  "weather-04": "phrases/weather-04.mp3",
  "weather-05": "phrases/weather-05.mp3",
  "weather-06": "phrases/weather-06.mp3",
  "weather-07": "phrases/weather-07.mp3",
  "weather-08": "phrases/weather-08.mp3",
  "health-01": "phrases/health-01.mp3",
  "health-02": "phrases/health-02.mp3",
  "health-03": "phrases/health-03.mp3",
  "health-04": "phrases/health-04.mp3",
  "health-05": "phrases/health-05.mp3",
  "health-06": "phrases/health-06.mp3",
  "health-07": "phrases/health-07.mp3",
  "health-08": "phrases/health-08.mp3",
  "health-09": "phrases/health-09.mp3",
  "home-01": "phrases/home-01.mp3",
  "home-02": "phrases/home-02.mp3",
  "home-03": "phrases/home-03.mp3",
  "home-04": "phrases/home-04.mp3",
  "home-05": "phrases/home-05.mp3",
  "home-06": "phrases/home-06.mp3",
  "home-07": "phrases/home-07.mp3",
  "home-08": "phrases/home-08.mp3",
  "home-09": "phrases/home-09.mp3",
  "buddhism-dharma-teachings-01": "phrases/buddhism-dharma-teachings-01.mp3",
  "buddhism-dharma-teachings-02": "phrases/buddhism-dharma-teachings-02.mp3",
  "buddhism-dharma-teachings-03": "phrases/buddhism-dharma-teachings-03.mp3",
  "buddhism-dharma-teachings-04": "phrases/buddhism-dharma-teachings-04.mp3",
  "buddhism-dharma-teachings-05": "phrases/buddhism-dharma-teachings-05.mp3",
  "buddhism-dharma-teachings-06": "phrases/buddhism-dharma-teachings-06.mp3",
  "buddhism-dharma-teachings-07": "phrases/buddhism-dharma-teachings-07.mp3",
  "buddhism-dharma-teachings-08": "phrases/buddhism-dharma-teachings-08.mp3",
  "buddhism-dharma-teachings-09": "phrases/buddhism-dharma-teachings-09.mp3",
  "meditation-practice-01": "phrases/meditation-practice-01.mp3",
  "meditation-practice-02": "phrases/meditation-practice-02.mp3",
  "meditation-practice-03": "phrases/meditation-practice-03.mp3",
  "meditation-practice-04": "phrases/meditation-practice-04.mp3",
  "meditation-practice-05": "phrases/meditation-practice-05.mp3",
  "meditation-practice-06": "phrases/meditation-practice-06.mp3",
  "meditation-practice-07": "phrases/meditation-practice-07.mp3",
  "meditation-practice-08": "phrases/meditation-practice-08.mp3",
  "meditation-practice-09": "phrases/meditation-practice-09.mp3",
  "retreats-offerings-01": "phrases/retreats-offerings-01.mp3",
  "retreats-offerings-02": "phrases/retreats-offerings-02.mp3",
  "retreats-offerings-03": "phrases/retreats-offerings-03.mp3",
  "retreats-offerings-04": "phrases/retreats-offerings-04.mp3",
  "retreats-offerings-05": "phrases/retreats-offerings-05.mp3",
  "retreats-offerings-06": "phrases/retreats-offerings-06.mp3",
  "retreats-offerings-07": "phrases/retreats-offerings-07.mp3",
  "retreats-offerings-08": "phrases/retreats-offerings-08.mp3",
  "retreats-offerings-09": "phrases/retreats-offerings-09.mp3",
  "mind-karma-reflection-01": "phrases/mind-karma-reflection-01.mp3",
  "mind-karma-reflection-02": "phrases/mind-karma-reflection-02.mp3",
  "mind-karma-reflection-03": "phrases/mind-karma-reflection-03.mp3",
  "mind-karma-reflection-04": "phrases/mind-karma-reflection-04.mp3",
  "mind-karma-reflection-05": "phrases/mind-karma-reflection-05.mp3",
  "mind-karma-reflection-06": "phrases/mind-karma-reflection-06.mp3",
  "mind-karma-reflection-07": "phrases/mind-karma-reflection-07.mp3",
  "mind-karma-reflection-08": "phrases/mind-karma-reflection-08.mp3",
  "mind-karma-reflection-09": "phrases/mind-karma-reflection-09.mp3",
  "phone-internet-01": "phrases/phone-internet-01.mp3",
  "phone-internet-02": "phrases/phone-internet-02.mp3",
  "phone-internet-03": "phrases/phone-internet-03.mp3",
  "phone-internet-04": "phrases/phone-internet-04.mp3",
  "phone-internet-05": "phrases/phone-internet-05.mp3",
  "phone-internet-06": "phrases/phone-internet-06.mp3",
  "phone-internet-07": "phrases/phone-internet-07.mp3",
  "phone-internet-08": "phrases/phone-internet-08.mp3",
  "daily-routine-01": "phrases/daily-routine-01.mp3",
  "daily-routine-02": "phrases/daily-routine-02.mp3",
  "daily-routine-03": "phrases/daily-routine-03.mp3",
  "daily-routine-04": "phrases/daily-routine-04.mp3",
  "daily-routine-05": "phrases/daily-routine-05.mp3",
  "daily-routine-06": "phrases/daily-routine-06.mp3",
  "daily-routine-07": "phrases/daily-routine-07.mp3",
  "daily-routine-08": "phrases/daily-routine-08.mp3",
  "daily-routine-09": "phrases/daily-routine-09.mp3",
  "hotels-accommodation-01": "phrases/hotels-accommodation-01.mp3",
  "hotels-accommodation-02": "phrases/hotels-accommodation-02.mp3",
  "hotels-accommodation-03": "phrases/hotels-accommodation-03.mp3",
  "hotels-accommodation-04": "phrases/hotels-accommodation-04.mp3",
  "hotels-accommodation-05": "phrases/hotels-accommodation-05.mp3",
  "hotels-accommodation-06": "phrases/hotels-accommodation-06.mp3",
  "hotels-accommodation-07": "phrases/hotels-accommodation-07.mp3",
  "hotels-accommodation-08": "phrases/hotels-accommodation-08.mp3",
  "hotels-accommodation-09": "phrases/hotels-accommodation-09.mp3",
};

export function getPhraseAudioFile(phraseId: string): string | null {
  const file = PHRASE_AUDIO_MAP[phraseId];
  return file && file.trim().length > 0 ? file.trim() : null;
}

export function hasPhraseAudio(phraseId: string): boolean {
  return getPhraseAudioFile(phraseId) !== null;
}

export const PHRASE_GROUPS: PhraseGroup[] = [
  {
    id: "greetings-politeness",
    level: "Beginner 2",
    title: "Greetings & Politeness",
    titleTibetan: "ཞེ་སའི་འཚམས་འདྲི།",
    description:
      "Say hello, thank someone and take your leave with the right level of respect.",
    phrases: [
      phrase(
        "greetings",
        1,
        "བཀྲ་ཤིས་བདེ་ལེགས།",
        "Tashi delek",
        "Hello / Good fortune",
        "Formal / auspicious"
      ),
      phrase(
        "greetings",
        2,
        "ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།",
        "Khyerang kusuk depo yinpe?",
        "How are you?",
        "Honorific"
      ),
      phrase(
        "greetings",
        3,
        "ང་བདེ་པོ་ཡིན། ཐུགས་རྗེ་ཆེ།",
        "Nga depo yin. Thukje che.",
        "I'm well, thank you.",
        "Standard"
      ),
      phrase(
        "greetings",
        4,
        "ཐུགས་རྗེ་ཆེ།",
        "Thukje che",
        "Thank you.",
        "Standard"
      ),
      phrase(
        "greetings",
        5,
        "གང་ཡང་གནང་གི་མ་རེད།",
        "Gangyang nang gi mare",
        "You're welcome.",
        "Honorific"
      ),
      phrase(
        "greetings",
        6,
        "དགོངས་དག",
        "Gongdak",
        "Excuse me / Sorry.",
        "Polite"
      ),
      phrase(
        "greetings",
        7,
        "ག་ལེར་ཕེབས།",
        "Gale phep",
        "Goodbye (to someone leaving)",
        "Honorific"
      ),
      phrase(
        "greetings",
        8,
        "ག་ལེར་བཞུགས།",
        "Gale zhuk",
        "Goodbye (to someone staying)",
        "Honorific"
      ),
      phrase(
        "greetings",
        9,
        "རྗེས་ལ་མཇལ་ཡོང་།",
        "Jela jeyong",
        "See you later.",
        "Honorific"
      ),
    ],
  },
  {
    id: "introducing-yourself",
    level: "Beginner 2",
    title: "Introducing Yourself",
    titleTibetan: "ངོ་སྤྲོད།",
    description:
      "Share your name and where you come from, then ask for help when speech is too fast.",
    phrases: [
      phrase(
        "introductions",
        1,
        "ཁྱེད་རང་གི་མཚན་ལ་ག་རེ་ཞུ་གི་ཡོད།",
        "Khyerang gi tsen la gare zhugi yö?",
        "What is your name?",
        "Honorific"
      ),
      phrase(
        "introductions",
        2,
        "ངའི་མིང་ལ་...ཟེར་གྱི་ཡོད།",
        "Nge ming la ... sergi yö.",
        "My name is...",
        "Standard"
      ),
      phrase(
        "introductions",
        3,
        "ཁྱེད་རང་ག་ནས་ཡིན།",
        "Khyerang gane yin?",
        "Where are you from?",
        "Polite"
      ),
      phrase(
        "introductions",
        4,
        "ང་...ནས་ཡིན།",
        "Nga ... ne yin.",
        "I am from...",
        "Standard"
      ),
      phrase(
        "introductions",
        5,
        "ཁྱེད་རང་མཇལ་ནས་དགའ་པོ་བྱུང་།",
        "Khyerang jene gapo chung.",
        "Nice to meet you.",
        "Honorific"
      ),
      phrase(
        "introductions",
        6,
        "ངས་བོད་སྐད་སྦྱོང་གི་ཡོད།",
        "Nge Böke jonggi yö.",
        "I am learning Tibetan.",
        "Standard"
      ),
      phrase(
        "introductions",
        7,
        "ངས་བོད་སྐད་ཏོག་ཙམ་ཤེས་ཀྱི་ཡོད།",
        "Nge Böke toktsam shengi yö.",
        "I know a little Tibetan.",
        "Standard"
      ),
      phrase(
        "introductions",
        8,
        "ག་ལེར་གསུང་རོགས་གནང་།",
        "Gale sung rognang.",
        "Please speak slowly.",
        "Honorific"
      ),
      phrase(
        "introductions",
        9,
        "ཡང་བསྐྱར་གསུང་རོགས་གནང་།",
        "Yangkyar sung rognang.",
        "Please say that again.",
        "Honorific"
      ),
    ],
  },
  {
    id: "eating-tea-houses",
    level: "Beginner 2",
    title: "Eating & Tea Houses",
    titleTibetan: "ཁ་ལག་དང་ཇ་ཁང་།",
    description:
      "Order food and tea, explain what you eat and ask for the bill.",
    phrases: [
      phrase(
        "eating",
        1,
        "བོད་ཇ་གཅིག་གནང་རོགས།",
        "Böja chik nang rog.",
        "One butter tea, please.",
        "Polite"
      ),
      phrase(
        "eating",
        2,
        "མངར་ཇ་གཅིག་གནང་རོགས།",
        "Ngaja chik nang rog.",
        "One sweet tea, please.",
        "Polite"
      ),
      phrase(
        "eating",
        3,
        "མོག་མོག་སྡེར་མ་གང་གནང་རོགས་གནང་།",
        "Momo derma gang nang rognang.",
        "One plate of momos, please.",
        "Polite"
      ),
      phrase(
        "eating",
        4,
        "ཐུག་པ་ཡོད་པས།",
        "Thukpa yöpe?",
        "Do you have thukpa?",
        "Standard"
      ),
      phrase(
        "eating",
        5,
        "ངས་ཤ་ཟ་གི་མེད།",
        "Nge sha sagi me.",
        "I don't eat meat.",
        "Standard"
      ),
      phrase(
        "eating",
        6,
        "ཁ་ཚ་པོ་མེད་པ་གནང་རོགས་གནང་།",
        "Khatsapo mepa nang rognang.",
        "Not spicy, please.",
        "Polite"
      ),
      phrase(
        "eating",
        7,
        "ཞིམ་པོ་ཞེ་དྲགས་འདུག",
        "Zhimpo zhedra duk!",
        "It's very delicious!",
        "Standard"
      ),
      phrase(
        "eating",
        8,
        "རྩིས་རྒྱག་རོགས་གནང་།",
        "Tsi gyag rognang.",
        "The bill, please.",
        "Polite"
      ),
    ],
  },
  {
    id: "shopping-numbers",
    level: "Beginner 2",
    title: "Shopping & Numbers",
    titleTibetan: "ཉོ་ཆ་དང་གྲངས་ཀ།",
    description:
      "Ask about prices, look at another option and decide what to buy.",
    phrases: [
      phrase(
        "shopping",
        1,
        "འདི་ག་རེ་རེད།",
        "Di gare re?",
        "What is this?",
        "Standard"
      ),
      phrase(
        "shopping",
        2,
        "འདི་ལ་ག་ཚོད་རེད།",
        "Di la gatso re?",
        "How much is this?",
        "Standard"
      ),
      phrase(
        "shopping",
        3,
        "གོང་ཆེན་པོ་ཞེ་དྲགས་འདུག",
        "Gong chenpo zhedra duk.",
        "It's very expensive.",
        "Standard"
      ),
      phrase(
        "shopping",
        4,
        "ཏོག་ཙམ་གཅག་རོགས་གནང་།",
        "Toktsam chag rognang.",
        "Please lower the price a little.",
        "Polite"
      ),
      phrase(
        "shopping",
        5,
        "འདི་ལ་གཅིག་བལྟ་འགྲིག་གི་རེད་པས།",
        "Di la chik ta choggi repe?",
        "May I have a look at this?",
        "Polite"
      ),
      phrase(
        "shopping",
        6,
        "གཞན་པ་ཡོད་པས།",
        "Zhenpa yöpe?",
        "Do you have another one?",
        "Standard"
      ),
      phrase(
        "shopping",
        7,
        "ངས་འདི་ཉོ་གི་ཡིན།",
        "Nge di nyogi yin.",
        "I'll buy this one.",
        "Standard"
      ),
      phrase(
        "shopping",
        8,
        "འདི་མི་དགོས། ཐུགས་རྗེ་ཆེ།",
        "Di migo, thukje che.",
        "I don't need this, thank you.",
        "Polite"
      ),
    ],
  },
  {
    id: "getting-around",
    level: "Beginner 2",
    title: "Getting Around",
    titleTibetan: "འགྲིམས་འགྲུལ།",
    description:
      "Find a place, understand simple directions and tell a driver where to stop.",
    phrases: [
      phrase(
        "directions",
        1,
        "གསང་སྤྱོད་ག་པར་ཡོད་རེད།",
        "Sangchö gapar yöre?",
        "Where is the bathroom?",
        "Polite"
      ),
      phrase(
        "directions",
        2,
        "...ག་པར་ཡོད་རེད།",
        "... gapar yöre?",
        "Where is ...?",
        "Standard"
      ),
      phrase(
        "directions",
        3,
        "འདི་ནས་ཐག་རིང་པོ་ཡོད་རེད་པས།",
        "Dine thak ringpo yörepe?",
        "Is it far from here?",
        "Standard"
      ),
      phrase(
        "directions",
        4,
        "ཐག་ཉེ་པོ་རེད་པས།",
        "Thak nyepo repe?",
        "Is it close?",
        "Standard"
      ),
      phrase(
        "directions",
        5,
        "གཡས་ལ་ཕེབས། / གཡོན་ལ་ཕེབས།",
        "Ye la phep / Yön la phep.",
        "Go right / Go left.",
        "Honorific"
      ),
      phrase(
        "directions",
        6,
        "ཐད་ཀར་ཕེབས།",
        "Thekar phep.",
        "Go straight ahead.",
        "Honorific"
      ),
      phrase(
        "directions",
        7,
        "ང་...ལ་འགྲོ་དགོས་ཡོད།",
        "Nga ... la dro go yö.",
        "I need to go to...",
        "Standard"
      ),
      phrase(
        "directions",
        8,
        "འདིར་བཀག་རོགས་གནང་།",
        "Dir kag rognang.",
        "Please stop here.",
        "Polite (taxi)"
      ),
    ],
  },
  {
    id: "at-a-monastery",
    level: "Pre-Intermediate",
    title: "At a Monastery",
    titleTibetan: "དགོན་པར།",
    description:
      "Ask permission, make an offering and move respectfully around a monastery.",
    phrases: [
      phrase(
        "monastery",
        1,
        "དགོན་པ་འདིའི་མཚན་ལ་ག་རེ་ཞུ་གི་ཡོད་རེད།",
        "Gönpa di tsen la gare zhugi yöre?",
        "What is the name of this monastery?",
        "Honorific"
      ),
      phrase(
        "monastery",
        2,
        "ནང་ལ་འཛུལ་ཆོག་གི་རེད་པས།",
        "Nang la dzül choggi repe?",
        "May I go inside?",
        "Polite"
      ),
      phrase(
        "monastery",
        3,
        "འདིར་པར་རྒྱག་ཆོག་གི་རེད་པས།",
        "Dir par gyag choggi repe?",
        "May I take photos here?",
        "Polite"
      ),
      phrase(
        "monastery",
        4,
        "རིན་པོ་ཆེ་མཇལ་ཁ་ཞུ་ཆོག་གི་རེད་པས།",
        "Rinpoche jalkha zhu choggi repe?",
        "May I have an audience with Rinpoche?",
        "High honorific"
      ),
      phrase(
        "monastery",
        5,
        "ཁ་བཏགས་འབུལ་ཆོག་གི་རེད་པས།",
        "Khata bül choggi repe?",
        "May I offer a khata?",
        "Honorific"
      ),
      phrase(
        "monastery",
        6,
        "སྐོར་ར་ག་པར་རྒྱག་དགོས་རེད།",
        "Kora gapar gyag gore?",
        "Where should I do kora?",
        "Standard"
      ),
      phrase(
        "monastery",
        7,
        "ཞལ་འདེབས་ག་པར་འབུལ་དགོས་རེད།",
        "Zheldep gapar bül gore?",
        "Where can I make a donation?",
        "Honorific"
      ),
      phrase(
        "monastery",
        8,
        "སྨོན་ལམ་འདེབས་རོགས་གནང་།",
        "Mönlam dep rognang.",
        "Please make prayers (for me/us).",
        "Honorific"
      ),
      phrase(
        "monastery",
        9,
        "བྱིན་རླབས་གནང་རོགས་གནང་།",
        "Jinlap nang rognang.",
        "Please give a blessing.",
        "Honorific"
      ),
    ],
  },
  {
    id: "making-plans",
    level: "Pre-Intermediate",
    title: "Making Plans",
    titleTibetan: "འཆར་གཞི་བཟོ་བ།",
    description:
      "Suggest a meeting, agree on a time and place, or explain that you are busy.",
    phrases: [
      phrase(
        "plans",
        1,
        "དེ་རིང་དགོང་མོ་དུས་ཚོད་ཡོད་པས།",
        "Dering gongmo dütsö yöpe?",
        "Are you free this evening?",
        "Standard"
      ),
      phrase(
        "plans",
        2,
        "སང་ཉིན་ཐུག་གི་ཡིན་པས།",
        "Sangnyin thuggi yinpe?",
        "Shall we meet tomorrow?",
        "Standard"
      ),
      phrase(
        "plans",
        3,
        "ཇ་འཐུང་བར་འགྲོ་གི་ཡིན་པས།",
        "Ja thungwar drogi yinpe?",
        "Would you like to go for tea?",
        "Standard"
      ),
      phrase(
        "plans",
        4,
        "ཆུ་ཚོད་ག་ཚོད་ལ་ཐུག་གི་ཡིན།",
        "Chütsö gatso la thuggi yin?",
        "What time shall we meet?",
        "Standard"
      ),
      phrase(
        "plans",
        5,
        "ག་པར་ཐུག་གི་ཡིན།",
        "Gapar thuggi yin?",
        "Where shall we meet?",
        "Standard"
      ),
      phrase(
        "plans",
        6,
        "ཡག་པོ་འདུག འགྲོ་དང་འགྲོ།",
        "Yakpo duk, dro dang dro!",
        "Sounds good, let's go!",
        "Casual / Warm"
      ),
      phrase(
        "plans",
        7,
        "དགོངས་དག དེ་རིང་ང་བྲེལ་བ་འདུག",
        "Gongdak, dering nga drewa duk.",
        "Sorry, I'm busy today.",
        "Polite"
      ),
      phrase(
        "plans",
        8,
        "རྗེས་མ་ཐུག་ཡོང་།",
        "Jema thug yong.",
        "Let's meet another time.",
        "Standard"
      ),
      phrase(
        "plans",
        9,
        "ང་ལམ་བར་ལ་ཡོད།",
        "Nga lambar la yö.",
        "I'm on my way.",
        "Standard"
      ),
    ],
  },
  {
    id: "weather-small-talk",
    level: "Pre-Intermediate",
    title: "Weather & Small Talk",
    titleTibetan: "གནམ་གཤིས་དང་ཅི་འཕྲོས་མོལ་འཕྲོས།",
    description:
      "Talk about the day, your work, your family and your time in Tibet.",
    phrases: [
      phrase(
        "weather",
        1,
        "དེ་རིང་གནམ་གཤིས་ཡག་པོ་འདུག",
        "Dering namshi yakpo duk.",
        "The weather is nice today.",
        "Standard"
      ),
      phrase(
        "weather",
        2,
        "དེ་རིང་གྲང་མོ་ཞེ་དྲགས་འདུག",
        "Dering drangmo zhedra duk.",
        "It's very cold today.",
        "Standard"
      ),
      phrase(
        "weather",
        3,
        "དེ་རིང་ཚ་པོ་ཞེ་དྲགས་འདུག",
        "Dering tsapo zhedra duk.",
        "It's very hot today.",
        "Standard"
      ),
      phrase(
        "weather",
        4,
        "ཆར་པ་བབས་ཀྱི་འདུག",
        "Charpa bapki duk.",
        "It's raining.",
        "Standard"
      ),
      phrase(
        "weather",
        5,
        "ཁྱེད་རང་ཕྱག་ལས་ག་རེ་གནང་གི་ཡོད།",
        "Khyerang chakle gare nanggi yö?",
        "What work do you do?",
        "Honorific"
      ),
      phrase(
        "weather",
        6,
        "འདིར་བཞུགས་ནས་ཡུན་རིང་པོ་ཕྱིན་སོང་པས།",
        "Dir zhukne yün ringpo chin song pe?",
        "Have you been staying here long?",
        "Honorific"
      ),
      phrase(
        "weather",
        7,
        "བོད་ལ་ཐེངས་དང་པོ་ཡིན་པས།",
        "Bö la theng dangpo yinpe?",
        "Is this your first time in Tibet?",
        "Standard"
      ),
      phrase(
        "weather",
        8,
        "ཁྱེད་རང་གི་ནང་མི་ཚང་མ་བདེ་པོ་ཡིན་པས།",
        "Khyerang gi nangmi tsangma depo yinpe?",
        "Is your whole family well?",
        "Polite"
      ),
    ],
  },
  {
    id: "health-emergencies",
    level: "Pre-Intermediate",
    title: "Health & Emergencies",
    titleTibetan: "འཕྲོད་བསྟེན་དང་ཛ་དྲག",
    description:
      "Ask for help, describe common symptoms and find medical assistance.",
    phrases: [
      phrase(
        "health",
        1,
        "རོགས་པ་གནང་རོགས་གནང་།",
        "Rokpa nang rognang!",
        "Please help me!",
        "Polite / Urgent"
      ),
      phrase(
        "health",
        2,
        "ང་ན་གི་འདུག",
        "Nga nagi duk.",
        "I'm feeling sick.",
        "Standard"
      ),
      phrase(
        "health",
        3,
        "ངའི་མགོ་ན་གི་འདུག",
        "Nge go nagi duk.",
        "I have a headache.",
        "Standard"
      ),
      phrase(
        "health",
        4,
        "ངའི་གྲོད་ཁོག་ན་གི་འདུག",
        "Nge drökhok nagi duk.",
        "I have a stomachache.",
        "Standard"
      ),
      phrase(
        "health",
        5,
        "ང་དབུགས་འཚང་གི་འདུག",
        "Nga uk tsanggi duk.",
        "I'm short of breath.",
        "Altitude useful"
      ),
      phrase(
        "health",
        6,
        "སྨན་ཁང་ག་པར་ཡོད་རེད།",
        "Menkhang gapar yöre?",
        "Where is the hospital / clinic?",
        "Standard"
      ),
      phrase(
        "health",
        7,
        "སྨན་ཚོང་ཁང་ག་པར་ཡོད་རེད།",
        "Mentsongkhang gapar yöre?",
        "Where is the pharmacy?",
        "Standard"
      ),
      phrase(
        "health",
        8,
        "ཨེམ་ཆི་སྐད་གཏོང་རོགས་གནང་།",
        "Emchi ke tong rognang.",
        "Please call a doctor.",
        "Polite"
      ),
      phrase(
        "health",
        9,
        "ངའི་ཁ་པར་བརླགས་སོང་།",
        "Nge khapar lak song.",
        "I lost my phone.",
        "Standard"
      ),
    ],
  },
  {
    id: "at-a-tibetan-home",
    level: "Pre-Intermediate",
    title: "At a Tibetan Home",
    titleTibetan: "བོད་ཁྱིམ།",
    description:
      "Welcome a guest, accept hospitality and politely decline another helping.",
    phrases: [
      phrase(
        "home",
        1,
        "ནང་ལ་ཕེབས་རོགས་གནང་།",
        "Nang la phep rognang.",
        "Please come inside.",
        "Honorific (host)"
      ),
      phrase(
        "home",
        2,
        "བཞུགས་རོགས་གནང་།",
        "Zhuk rognang.",
        "Please have a seat.",
        "Honorific (host)"
      ),
      phrase(
        "home",
        3,
        "གསོལ་ཇ་མཆོད།",
        "Sölja chö.",
        "Please have some tea.",
        "Honorific (host)"
      ),
      phrase(
        "home",
        4,
        "མཆོད་རོགས་གནང་།",
        "Chö rognang.",
        "Please eat / drink.",
        "Honorific (host)"
      ),
      phrase(
        "home",
        5,
        "གྲོད་ཁོག་བརྒྱགས་སོང་། ཐུགས་རྗེ་ཆེ།",
        "Drökhok gyag song, thukje che.",
        "I'm full, thank you.",
        "Polite (guest)"
      ),
      phrase(
        "home",
        6,
        "ད་འགྲིག་སོང་། ཐུགས་རྗེ་ཆེ།",
        "Da drik song, thukje che.",
        "That's enough now, thank you.",
        "Polite (refills)"
      ),
      phrase(
        "home",
        7,
        "ཁྱེད་རང་གི་ཁང་པ་སྙིང་རྗེ་པོ་འདུག",
        "Khyerang gi khangpa nyingjepo duk.",
        "Your home is lovely.",
        "Polite (guest)"
      ),
      phrase(
        "home",
        8,
        "སྐུ་མཁྱེན། ཐུགས་འཁུར་མ་གནང་།",
        "Kukhyen, thukkhur ma nang.",
        "Please don't worry.",
        "Honorific (guest)"
      ),
      phrase(
        "home",
        9,
        "སྣེ་ལེན་གནང་བར་ཐུགས་རྗེ་ཆེ།",
        "Nelen nangwar thukje che.",
        "Thank you for your hospitality.",
        "Honorific (guest)"
      ),
    ],
  },
  {
    id: "buddhism-dharma-teachings",
    level: "Pre-Intermediate",
    title: "Buddhism & Dharma Teachings",
    titleTibetan: "ནང་ཆོས་དང་བཀའ་ཁྲིད།",
    description:
      "Ask about teachings, explore Dharma and speak respectfully with a teacher.",
    phrases: [
      phrase(
        "buddhism-dharma-teachings",
        1,
        "བཀའ་ཁྲིད་ཆུ་ཚོད་ག་ཚོད་ལ་འགོ་འཛུགས་ཀྱི་རེད།",
        "Katri chütsö gatso la go tsukgi re?",
        "What time does the teaching start?",
        "Honorific"
      ),
      phrase(
        "buddhism-dharma-teachings",
        2,
        "དེ་རིང་གི་བཀའ་ཁྲིད་ག་རེའི་སྐོར་ལ་རེད།",
        "Dering gi katri gare’i kor la re?",
        "What is today's teaching about?",
        "Honorific"
      ),
      phrase(
        "buddhism-dharma-teachings",
        3,
        "ང་ནང་ཆོས་ལ་དོ་སྣང་ཡོད།",
        "Nga nangchö la donang yö.",
        "I am interested in Buddhism.",
        "Standard"
      ),
      phrase(
        "buddhism-dharma-teachings",
        4,
        "འདིའི་དོན་དག་ག་རེ་རེད།",
        "Di döndak gare re?",
        "What is the meaning of this?",
        "Standard"
      ),
      phrase(
        "buddhism-dharma-teachings",
        5,
        "ང་ལ་དྲི་བ་གཅིག་ཞུ་རྒྱུ་ཡོད།",
        "Nga la driwa chik zhugyu yö.",
        "I have a question to ask.",
        "Humble / Polite"
      ),
      phrase(
        "buddhism-dharma-teachings",
        6,
        "སྙིང་རྗེ་དང་བྱམས་པ་གལ་ཆེན་པོ་རེད།",
        "Nyingje dang jampa galchenpo re.",
        "Compassion and loving-kindness are important.",
        "Standard"
      ),
      phrase(
        "buddhism-dharma-teachings",
        7,
        "ཆོས་དཔེ་འདི་གཡར་ན་འགྲིག་གི་རེད་པས།",
        "Chöpe di yar na drig gi repe?",
        "May I borrow this Dharma book?",
        "Polite"
      ),
      phrase(
        "buddhism-dharma-teachings",
        8,
        "སྐྱབས་འགྲོའི་སྡོམ་པ་ཞུ་གི་ཡིན།",
        "Kyamdro dompa zhugi yin.",
        "I will take refuge vows.",
        "Dharma / Formal"
      ),
      phrase(
        "buddhism-dharma-teachings",
        9,
        "རྒན་ལགས། ཐུགས་རྗེ་ཆེ་གནང་།",
        "Genla, thukje che nang.",
        "Thank you, teacher.",
        "Honorific"
      ),
    ],
  },
  {
    id: "meditation-practice",
    level: "Pre-Intermediate",
    title: "Meditation & Practice",
    titleTibetan: "སྒོམ་དང་ཉམས་ལེན།",
    description:
      "Talk about meditation, attention, breathing and daily practice.",
    phrases: [
      phrase(
        "meditation-practice",
        1,
        "ཁྱེད་རང་(གིས་)ཉིན་ལྟར་སྒོམ་རྒྱག་གི་ཡོད་པས།",
        "Khyerang nyintar gom gyaggi yöpe?",
        "Do you meditate every day?",
        "Polite"
      ),
      phrase(
        "meditation-practice",
        2,
        "ངས་ཞོགས་པ་སྒོམ་རྒྱག་གི་ཡོད།",
        "Nga zhokpa gom gyaggi yö.",
        "I meditate in the morning.",
        "Standard"
      ),
      phrase(
        "meditation-practice",
        3,
        "སྒྲུབ་ཁང་ག་པར་ཡོད་རེད།",
        "Grubkhang gapar yöre?",
        "Where is the meditation hall?",
        "Standard"
      ),
      phrase(
        "meditation-practice",
        4,
        "སེམས་ལྷོད་ལྷོད་བྱེད་དགོས་རེད།",
        "Sem lhölhö je gore.",
        "You need to relax the mind.",
        "Standard"
      ),
      phrase(
        "meditation-practice",
        5,
        "དབུགས་འབྱིན་རྔུབ་ལ་དོ་སྣང་བྱེད་དགོས་རེད།",
        "Uk jin ngub la donang je gore.",
        "You need to pay attention to your breath.",
        "Polite"
      ),
      phrase(
        "meditation-practice",
        6,
        "སེམས་གཅིག་ཏུ་སྒྲིམ་རོགས་གནང་།",
        "Sem chiktu drim rognang.",
        "Please focus your mind.",
        "Polite"
      ),
      phrase(
        "meditation-practice",
        7,
        "རྣམ་རྟོག་མང་པོ་འཆར་གི་འདུག",
        "Namtok mangpo chargi duk.",
        "Many conceptual thoughts are arising.",
        "Standard"
      ),
      phrase(
        "meditation-practice",
        8,
        "བསྔོ་བ་སྨོན་ལམ་རྒྱག་གི་ཡིན།",
        "Ngowa mönlam gyaggi yin.",
        "I will dedicate the merit.",
        "Dharma / Standard"
      ),
      phrase(
        "meditation-practice",
        9,
        "ཉམས་ལེན་ཡག་པོ་གནང་རོགས་གནང་།",
        "Nyamlen yakpo nang rognang.",
        "Please practice well.",
        "Honorific"
      ),
    ],
  },
  {
    id: "retreats-offerings",
    level: "Pre-Intermediate",
    title: "Retreats & Offerings",
    titleTibetan: "མཚམས་དང་མཆོད་འབུལ།",
    description:
      "Discuss retreats, prayers, offerings and respectful practice.",
    phrases: [
      phrase(
        "retreats-offerings",
        1,
        "ང་མཚམས་ལ་སྡོད་ཀྱི་ཡིན།",
        "Nga tsam la döki yin.",
        "I am going on retreat.",
        "Standard"
      ),
      phrase(
        "retreats-offerings",
        2,
        "ངག་བཅད་བྱེད་ཀྱི་ཡོད།",
        "Ngakche jeki yö.",
        "I am observing noble silence.",
        "Standard"
      ),
      phrase(
        "retreats-offerings",
        3,
        "ཞབས་བརྟན་གསོལ་འདེབས་འདོན་གྱི་ཡོད།",
        "Zhapten söldep döngi yö.",
        "I am reciting long-life prayers.",
        "Dharma / Polite"
      ),
      phrase(
        "retreats-offerings",
        4,
        "མར་མེ་འབུལ་གྱི་ཡིན།",
        "Marme bülgi yin.",
        "I will offer a butter lamp.",
        "Honorific"
      ),
      phrase(
        "retreats-offerings",
        5,
        "བདུག་སྤོས་འབུལ་ཆོག་གི་རེད་པས།",
        "Dukpö bül choggi repe?",
        "May I offer incense?",
        "Polite"
      ),
      phrase(
        "retreats-offerings",
        6,
        "ཕྱག་འཚལ་གྱི་ཡོད།",
        "Chak tselgi yö.",
        "I am doing prostrations.",
        "Standard"
      ),
      phrase(
        "retreats-offerings",
        7,
        "སྔགས་འདི་ག་འདྲས་འདོན་དགོས་རེད།",
        "Ngak di gandre dön gore?",
        "How should this mantra be recited?",
        "Standard"
      ),
      phrase(
        "retreats-offerings",
        8,
        "མཆོད་པ་བཤམས་རོགས་གནང་།",
        "Chöpa sham rognang.",
        "Please set up the offerings.",
        "Polite"
      ),
      phrase(
        "retreats-offerings",
        9,
        "དེ་རིང་ཚོགས་ཡོད་རེད་པས།",
        "Dering tsok yörepe?",
        "Is there a tsok offering today?",
        "Standard"
      ),
    ],
  },
  {
    id: "mind-karma-reflection",
    level: "Pre-Intermediate",
    title: "Mind, Karma & Daily Reflection",
    titleTibetan: "སེམས་དང་ལས་རྒྱུ་འབྲས།",
    description:
      "Reflect on compassion, patience, impermanence and the mind.",
    phrases: [
      phrase(
        "mind-karma-reflection",
        1,
        "ཚང་མ་མི་རྟག་པ་རེད།",
        "Tsangma mitakpa re.",
        "Everything is impermanent.",
        "Dharma / Standard"
      ),
      phrase(
        "mind-karma-reflection",
        2,
        "ལས་རྒྱུ་འབྲས་ལ་ཡིད་ཆེས་ཡོད།",
        "Le gyundre la yiche yö.",
        "I believe in karma (cause and effect).",
        "Standard"
      ),
      phrase(
        "mind-karma-reflection",
        3,
        "བཟོད་པ་སྒོམ་དགོས་རེད།",
        "Söpa gom gore.",
        "One needs to practice patience.",
        "Standard"
      ),
      phrase(
        "mind-karma-reflection",
        4,
        "ཁོང་ཁྲོ་མ་ལངས་རོགས་གནང་།",
        "Khongtro ma lang rognang.",
        "Please don't get angry.",
        "Polite"
      ),
      phrase(
        "mind-karma-reflection",
        5,
        "སེམས་པ་བཟང་པོ་བྱེད་དགོས་རེད།",
        "Sempa sangpo je gore.",
        "We should have a good heart.",
        "Standard"
      ),
      phrase(
        "mind-karma-reflection",
        6,
        "སེམས་པ་ཞི་བདེ་བག་ཕེབས་འདུག",
        "Sem zhide bag pheb duk.",
        "My mind feels peaceful and relaxed.",
        "Standard"
      ),
      phrase(
        "mind-karma-reflection",
        7,
        "ཆགས་སྡང་སྤང་དགོས་རེད།",
        "Chakdang pang gore.",
        "We need to let go of attachment and aversion.",
        "Dharma / Formal"
      ),
      phrase(
        "mind-karma-reflection",
        8,
        "སེམས་ཅན་ཐམས་ཅད་བདེ་བ་དང་ལྡན་པར་གྱུར་ཅིག",
        "Semchen thamche dewa dang denpar gyurchik.",
        "May all sentient beings have happiness.",
        "Prayer / Formal"
      ),
      phrase(
        "mind-karma-reflection",
        9,
        "དགེ་བ་བསགས་དགོས་རེད།",
        "Gewa sak gore.",
        "We should accumulate merit / virtue.",
        "Standard"
      ),
    ],
  },
  {
    id: "phone-internet",
    level: "Beginner 2",
    title: "Phone & Internet",
    titleTibetan: "ཁ་པར་དང་དྲ་རྒྱ།",
    description:
      "Make calls, send messages and ask about Wi-Fi or charging your phone.",
    phrases: [
      phrase(
        "phone-internet",
        1,
        "ཁྱེད་རང་གི་ཁ་པར་ཨང་གྲངས་ག་རེ་རེད།",
        "Khyerang gi khapar angdrang gare re?",
        "What is your phone number?",
        "Polite"
      ),
      phrase(
        "phone-internet",
        2,
        "ངས་རྗེས་ལ་ཁ་པར་གཏོང་གི་ཡིན།",
        "Nge jela khapar tonggi yin.",
        "I'll call you later.",
        "Standard"
      ),
      phrase(
        "phone-internet",
        3,
        "སྐད་ཆ་གསལ་པོ་གོ་གི་མི་འདུག",
        "Kecha selpo gogi minduk.",
        "I can't hear you clearly.",
        "Standard"
      ),
      phrase(
        "phone-internet",
        4,
        "ངས་འཕྲིན་ཐུང་བཏང་གི་ཡིན།",
        "Nge trinthung tanggi yin.",
        "I'll send you a text message.",
        "Standard"
      ),
      phrase(
        "phone-internet",
        5,
        "འདིར་ཝའི་ཕའི་ཡོད་རེད་པས།",
        "Dir waifai yörepe?",
        "Is there Wi-Fi here?",
        "Standard"
      ),
      phrase(
        "phone-internet",
        6,
        "གསང་གྲངས་ག་རེ་རེད།",
        "Sangdrang gare re?",
        "What is the password?",
        "Standard"
      ),
      phrase(
        "phone-internet",
        7,
        "ངའི་ཁ་པར་གློག་རྫོགས་སོང་།",
        "Nge khapar lok dzok song.",
        "My phone battery died.",
        "Standard"
      ),
      phrase(
        "phone-internet",
        8,
        "གློག་གསོག་སའི་ས་ཆ་ཡོད་པས།",
        "Lok soksai sacha yöpe?",
        "Is there a place to charge (my phone)?",
        "Standard"
      ),
    ],
  },
  {
    id: "daily-routine",
    level: "Beginner 2",
    title: "Daily Routine",
    titleTibetan: "ཉིན་རེའི་འཚོ་བ།",
    description:
      "Talk about waking up, working, cooking, resting and going to bed.",
    phrases: [
      phrase(
        "daily-routine",
        1,
        "ང་ཞོགས་པ་སྔ་པོ་ལངས་ཀྱི་ཡོད།",
        "Nga zhokpa ngapo langgi yö.",
        "I wake up early in the morning.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        2,
        "ང་དགོང་མོ་འཕྱི་པོ་ཉལ་གྱི་ཡོད།",
        "Nga gongmo chipo nyelgi yö.",
        "I go to bed late at night.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        3,
        "ངས་ཞོགས་ཟས་བཟས་ཚར་སོང་།",
        "Nge zhokse se tsar song.",
        "I've finished eating breakfast.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        4,
        "ངས་ལས་ཀ་བྱེད་ཀྱི་ཡོད།",
        "Nga leka jeki yö.",
        "I am working.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        5,
        "ངས་ངལ་གསོ་ཏོག་ཙམ་རྒྱག་གི་ཡིན།",
        "Nge ngelso toktsam gyaggi yin.",
        "I'm going to rest a little.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        6,
        "ང་ཐང་ཆད་སོང་།",
        "Nga thangche song.",
        "I'm tired.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        7,
        "ང་གཉིད་བྲོ་གི་འདུག",
        "Nga nyidrogi duk.",
        "I'm sleepy.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        8,
        "ངས་ཁ་ལག་བཟོ་གི་ཡོད།",
        "Nge khalak sogi yö.",
        "I am cooking.",
        "Standard"
      ),
      phrase(
        "daily-routine",
        9,
        "གཟིམ་འཇགས་གནང་གོ",
        "Zimjak nang go.",
        "Good night.",
        "Honorific"
      ),
    ],
  },
  {
    id: "hotels-accommodation",
    level: "Beginner 2",
    title: "Hotels & Accommodation",
    titleTibetan: "མགྲོན་ཁང་དང་སྡོད་གནས།",
    description: "Find a room, ask about amenities and arrange your stay.",
    phrases: [
      phrase(
        "hotels-accommodation",
        1,
        "ཉལ་ཁང་སྟོང་པ་ཡོད་པས།",
        "Nyelkhang tongpa yöpe?",
        "Do you have a vacant room?",
        "Standard"
      ),
      phrase(
        "hotels-accommodation",
        2,
        "མཚན་གཅིག་ལ་ག་ཚོད་རེད།",
        "Tsen chik la gatso re?",
        "How much is it for one night?",
        "Standard"
      ),
      phrase(
        "hotels-accommodation",
        3,
        "ཁང་པ་གཅིག་བལྟ་ཆོག་གི་རེད་པས།",
        "Khangpa chik ta choggi repe?",
        "May I see the room?",
        "Polite"
      ),
      phrase(
        "hotels-accommodation",
        4,
        "ཁང་པའི་ལྡེ་མིག་ག་པར་ཡོད་རེད།",
        "Khangpe demik gapar yöre?",
        "Where is the room key?",
        "Standard"
      ),
      phrase(
        "hotels-accommodation",
        5,
        "ཆུ་ཚ་པོ་ཡོད་རེད་པས།",
        "Chu tsapo yörepe?",
        "Is there hot water?",
        "Standard"
      ),
      phrase(
        "hotels-accommodation",
        6,
        "ཉལ་ཆས་གཅིག་ཁ་སྣོན་གནང་རོགས།",
        "Nyelche chik khanön nang rog.",
        "Please give me an extra blanket.",
        "Polite"
      ),
      phrase(
        "hotels-accommodation",
        7,
        "སྒོ་འདི་ཕྱེ་གི་མི་འདུག",
        "Go di chegi minduk.",
        "This door won't open.",
        "Standard"
      ),
      phrase(
        "hotels-accommodation",
        8,
        "ཞོགས་ཟས་ཆུ་ཚོད་ག་ཚོད་ལ་རེད།",
        "Zhokse chütsö gatso la re?",
        "What time is breakfast?",
        "Standard"
      ),
      phrase(
        "hotels-accommodation",
        9,
        "ང་སང་ཉིན་ཐོན་གྱི་ཡིན།",
        "Nga sangnyin thöngi yin.",
        "I am checking out tomorrow.",
        "Standard"
      ),
    ],
  },
];

export const PHRASE_COUNT = PHRASE_GROUPS.reduce(
  (total, group) => total + group.phrases.length,
  0
);

export function getPhraseGroup(id: string): PhraseGroup | undefined {
  return PHRASE_GROUPS.find((group) => group.id === id);
}

export function getPhrase(
  group: PhraseGroup,
  phraseId: string
): TibetanPhrase | undefined {
  return group.phrases.find((item) => item.id === phraseId);
}
