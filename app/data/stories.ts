// app/data/stories.ts
// 9 Traditional Tibetan Stories & Fables ported verbatim from the Tibetan Language Hub.
// Browser-safe & static-export compatible.

export type Story = {
  slug: string;
  tag: string;
  minutes: number;
  tibetanTitle: string;
  englishTitle: string;
  description: string;
  image: string;
  moral: string;
  tibetanText: string[];
  englishText: string[];
};

export type StoryAudioEntry = {
  /** Full HTTPS CDN URL or path relative to /public/sounds/ */
  tibetan?: string;
  /** Total duration of Tibetan narration in seconds */
  tibetanDuration?: number;
  /** Sample-accurate start timestamps (seconds) for each Tibetan paragraph */
  paragraphStarts?: number[];
  /** Full HTTPS CDN URL or path relative to /public/sounds/ */
  english?: string;
};

/**
 * Audio registry for story narrations (Tibetan hosted on Supabase Storage CDN).
 */
export const STORY_AUDIO_MAP: Record<string, StoryAudioEntry> = {
  "stone-lion": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/stone-lion-bo.mp3",
    tibetanDuration: 408.59,
    paragraphStarts: [3.02, 24.07, 46.2, 66.13, 93.58, 124.59, 139.44, 156.93, 171.42, 189.27, 213.32, 228.41, 253.06, 267.51, 284.4, 305.09, 321.34, 338.59, 358.88, 381.09, 392.5, 397.19],
  },
  "potala-palace": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/potala-palace-bo.mp3",
    tibetanDuration: 268.89,
    paragraphStarts: [2.66, 27.43, 68.96, 128.21, 188.14, 197.75, 201.76, 208.37, 235.1, 257.31, 259.48, 264.33],
  },
  "wealth-of-nor": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/wealth-of-nor-bo.mp3",
    tibetanDuration: 159.05,
    paragraphStarts: [2.14, 20.51, 92.72, 155.09],
  },
  "audacious-uncle": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/audacious-uncle-bo.mp3",
    tibetanDuration: 158.46,
    paragraphStarts: [2.7, 56.91, 84.64, 146.77, 149.02],
  },
  "sunday-pondering": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/sunday-pondering-bo.mp3",
    tibetanDuration: 132.69,
    paragraphStarts: [2.98, 42.19, 71.2, 106.61],
  },
  "foolish-householder": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/foolish-householder-bo.mp3",
    tibetanDuration: 105.42,
    paragraphStarts: [2.78, 23.07, 45.72, 63.21, 83.74],
  },
  "porky-business": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/porky-business-bo.mp3",
    tibetanDuration: 132.6,
    paragraphStarts: [2.7, 39.03, 66.16, 106.85, 125.66, 127.91, 130.72],
  },
  "cat-master": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/cat-master-bo.mp3",
    tibetanDuration: 156.89,
    paragraphStarts: [2.7, 5.51, 8.44, 11.21, 13.94, 42.63, 77.28, 120.17],
  },
  "nomad-jargon": {
    tibetan: "https://baujbbespfesfarwmdfr.supabase.co/storage/v1/object/public/loplao-audio/stories/nomad-jargon-bo.mp3",
    tibetanDuration: 39.25,
    paragraphStarts: [2.78, 12.75, 25.12, 34.97],
  },
};

export function getStoryAudio(slug: string): StoryAudioEntry {
  return STORY_AUDIO_MAP[slug] ?? {};
}

export const STORIES: Story[] = [
  {
    slug: "stone-lion",
    tag: "Fable",
    minutes: 8,
    tibetanTitle: "རྡོའི་སེང་གེས་ཁ་གདངས་པ།",
    englishTitle: "The Stone Lion Opens His Mouth",
    description:
      "Nearby a mountain there were two families: one was poor and the other rich. Every day the poor family struggled while the rich family prospered — until the day the stone lion spoke.",
    image: "/stories/story-stone-lion.jpg",
    moral: "Greed leads to ruin; generosity brings abundance.",
    tibetanText: [
      "༄༅། །རི་བོ་ཞིག་གི་རྩ་ན་ཁྱིམ་ཚང་གཉིས་ཡོད། ཁྱིམ་གཅིག་ནི་དབུལ་ཞིང༌། གཞན་དེ་ཕྱུག་པོ་ཡིན། ཁྱིམ་བདག་དབུལ་པོ་དེ་ཉིན་རེ་བཞིན་རི་མགོར་སོང་ནས་བུད་ཤིང་བཏུས་ཏེ་འཚོ་བ་བསྐྱལ། ཁོ་རི་མགོར་འགྲོ་སྐབས་ཉིན་གུང་གི་ལྟོ་ལ་རྩམ་པ་ཅུང་ཟད་རེ་ཁྱེར་ཏེ་ཉིན་གུང་ནང་ལ་མི་ལོག་པར། བུད་ཤིང་བཙོངས་ནས་འཚོ་བ་བསྐྱལ་གྱི་ཡོད།",
      "རི་མགོར་མི་མེད་པས། ཁོས་བུད་ཤིང་ཁུར་པོ་ཆེན་པོ་ཞིག་བཏུས་རྗེས། དེར་རྡོའི་སེངྒེ་ཞིག་ ཡོད་པ་དེའི་གམ་དུ་ངལ་གསོ་བྱས་ནས་བྲོ་རྩམ་ཟོས། ཁོས་ལྟོ་ཟ་དུས་རྩམ་པ་དང་མར་ ཕྱུར་རྡོའི་སེངྒེའི་རྡོ་སྟེགས་ཐོག་བཞག ཁོས་ལྟོ་ཆས་ཟ་ཁར་ད་དུང༌། \"ཨ་ཇོ་རྡོ་སེང་ལགས། མར་ཟན་ཅུང་ཟད་བཞེས་རོགས་གནང་\"ཞེས་རྩམ་པ་ཅུང་ཟད་རེ་རྡོའི་སེངྒེ་ལ་མཆོད།",
      "དེ་ལྟར་བྱས་ནས་ཉིན་མང་པོ་སོང༌། ཉིན་ཞིག་ཁོས་སྔར་བཞིན་བྱས་ཏེ། སྐད་ཆ་ཚིག་གཅིག་པོ་དེ་བཤད་པའི་ཚེ། རྡོའི་སེངྒེས་སྨྲས་པ་ \"ཐུགས་རྗེ་ཆེ། སྤུན་ཟླ་ལགས། ཁྱོད་ལ་སྙིང་རྗེའི་ བསམ་པ་ཆེན་པོ་འདུག རང་ལ་བྲོ་རྩམ་ཅུང་ཟད་ལས་མེད་ནའང་ང་ལ་ཉིན་རེ་བཞིན་ཟས་ཀྱིས་བསྙེན་བཀུར་བྱས་\"ཞེས་བཤད་བྱུང་པས།",
      "མི་དབུལ་པོ་དེ་ཐོག་མར་འཇིགས་ཡེར་བ་ཞིག་བྱུང་ནའང༌། རིམ་གྱིས་རྡོའི་སེངྒེས་ཁ་གྲག་པ་ཙམ་ལས་ཁོ་ལ་འཚེ་སེམས་མེད་པ་ཤེས་ནས་བག་ཕེབས་ཏེ། ཁོ་ན་རེ། \"ཨ་ཇོ་སེངྒེ་ལགས། ཁྱོད་ལ་ཡང་བདག་སྐྱོང་བྱེད་མཁན་མེད་པས། ངས་ཁྱོད་ལ་རྩམ་པ་ཅུང་ཟད་ཕུལ་བ་ནི་འོས་པ་ཞིག་རེད། ཀྱེ་མ་ང་ཧ་ཅང་དབུལ་བས་འབུལ་རྒྱུ་གཞན་ནི་མེད་\"ཟེར་ རང་གིས་རྒྱུན་པར་ཁྱེར་བའི་རྩམ་ཁུག་དེ་ཁྱེར་ནས་རི་མགོར་བུད་ཤིང་འཐུ་རུ་ཕྱིན།",
      "རྡོའི་སེངྒེའི་འགྲམ་དུ་སླེབས་དུས། རྡོའི་སེངྒེེས། \"སྤུན་ ཟླ། ཁྱོད་འོངས་སམ།\" ཞེས་ཟེར་བར། ཁོས་ད་གཟོད་སྔ་ཉིན་སེངྒེས་བཤད་པ་དྲན་ཏེ་འོ་ལགས། ང་འོངས་པ་ཡིན།\" ཞེས་ལན་བཏབ་པར། རྡོའི་སེངྒེ་ན་རེ། \"ད་ངས་ཁ་གདངས་ན། ཁྱོད་ཀྱིས་ངའི་མིད་པར་ལག་པ་བསྲིངས་ནས་དྲུས་དང་གསེར་འབྱུང་བས། ཅི་ཙམ་འདྲུ་ཐུབ་པ་དེ་ཙམ་དྲུས་ནས་ཁུག་མར་ཆུགས། ཉི་མ་མ་ཤར་བའི་སྔོན་ལ་ལག་པ་ཕྱིར་ལེན་དགོས། ཉི་མ་ཤར་ཚེ་ངའི་ཁ་ཟུམ་པ་ཡིན་པས། དེ་ངེས་པར་སེམས་ལ་འཛིན་དགོས་\"ཞེས་བཤད།",
      "\"ཁོས་ལེགས་སོ། ལེགས་སོ་\"ཞུས་པར། དེ་མ་ཐག་ སེངྒེས་ཁ་གདངས་བྱུང་བས་དྲུས་ཚེ་དྲུས་འོང་ཚད་གསེར་ཡིན་པས། ཡུད་ཙམ་གྱིས་ཁུག་མ་གང་སོང༌། ཁུག་མ་གང་བ་དང་ ཁོས་སྨྲས་པ། \"ཨ་ཇོ་སེངྒེ་ལགས་བཀའ་དྲིན་ཤིན་ཏུ་ཆེ་\"ཞེས་ཞུས།",
      "རྡོའི་སེངྒེ་ན་རེ། \"ཁྱོད་ཀྱི་ཁུག་མ་གང་སོང་ངམ། ཁུག་མ་ཆེན་པོ་ཞིག་ཁྱེར་འོངས་ན་གསེར་མང་པོ་་བཅུག་ཆོག་པ་ལ་\"ཟེར་བར། ཁོས་སྨྲས་པ། \"འདི་ངས་ཚེ་གང་ལ་སྤྱད་ནའང་འདང༌། ཁྱེད་ཀྱིས་ལྟོས་དང༌། འདི་འདྲ་མང་བས་ད་དུང་མི་འདང་ངམ་\"ཟེར་ བཞིན་ཁུག་མ་ཡར་བཏེགས།",
      "དེའི་ཚེ་ཉི་མ་ཡང་ཤར་བྱུང་བས། ཁོས་བུད་ཤིང་བཏུས་ནས་སླར་ཡང་ཡུལ་ལ་ལོག་གོ ། དེ་ནས་བཟུང་ཁོ་རི་མགོར་བུད་ཤིང་བཏུ་བར་མ་སོང་ཡང༌། གསེར་མང་པོ་ཡོད་པས། ལྟོ་གོས་ལ་སེམས་ཁྲལ་བྱེད་དགོས་པ་ཅི་ཡང་མ་བྱུང༌།",
      "རྟ་ནོར་ལུག་གསུམ་ཡང་ཡོད། ཁང་པ་ཡང་གསར་པ་བཟོས། ཟས་གོས་ལོངས་སྤྱོད་གང་འདོད་ལྟར་ཡོད་པས། ར་བ་ཕྱུགས་ཀྱིས་གང༌། བང་མཛོད་འབྲུ་ཡིས་གང་ཟེར་བ་ལྟར་གྱུར། ཁོའི་ཁྱིམ་གྱི་གནས་ཚུལ་ཁྱིམ་མཚེས་ཕྱུག་པོ་དེས་མཐོང་ནས་ཁོས་བསམ་བློ་སྣ་ཚོགས་འདི་ལྟར་བཏང༌།",
      "དབུལ་པོ་འདི་ལ་སྔར་ཡིན་ན་བོང་རྒན་སྤུ་མེད་གཅིག་ལས་མེད། ད་ལྟ་གློ་བུར་དུ་ཁྱིམ་ཆེན་ཞིག་ཏུ་གྱུར་འདུག་པས། བརྐུས་པ་ཡིན་ནམ་ཕྲོགས་པ་ཡིན། གང་ལྟར་ཡང་གསལ་པོ་ཞིག་འདྲི་དགོས་སྙམ་ནས་རུ་མྱུལ་བྱེད་ཁུལ་བྱས་ནས་དབུལ་པོའི་ཁྱིམ་ལ་སླེབས་ ཏེ། ཁོས་ཁ་སྙན་ཚིག་འཇམ་མང་པོ་ཞིག་བཤད་པའི་མཐར་ནོར་འཐོབ་ཚུལ་དང༌། ཁྱིམ་ཇི་ལྟར་ཕྱུག་ཏུ་སོང་བ་སོགས་དྲིས།",
      "དབུལ་པོ་དེ་ནི་བསམ་པ་དྲང་པོ་ཞིག་ཡིན་པས། སྦ་གསང་མེད་པར་གསེར་བྱུང་ཚུལ་ཐམས་ཅད་དྲང་པོར་ཁྱིམ་མཚེས་ལ་བཤད། ཕྱུག་པོས་ཐོས་འཕྲལ་སྲེད་ཞེན་གྱི་འགྲམ་ཆུ་ལྡང་ཞིང༌། འདོད་ཧམ་དྲག་པོས་བཟོད་གླགས་མེད་པར་གྱུར།",
      "རང་ཉིད་དེ་འདྲའི་ནོར་བཟང་པོ་དང་ཅིའི་ཕྱིར་མ་འཕྲད་སྙམ་ནས་ཤུགས་རིང་འབྱིན་བཞིན། རྡོའི་སེངྒེ་ཡོད་སའི་གནས་དང༌། བུད་ཤིང་ཇི་ལྟར་བཏུས་པ་སོགས་གཏིང་ཐག་ཆོད་པ་ཞིག་དྲིས་ནས་ངེས་ངེས་ཏིག་ཏིག་བྱས་རྗེས་སླར་ཁྱིམ་དུ་ལོག ཁོ་ཁྱིམ་དུ་སླེབས་རྗེས་མཚན་མོ་གཉིད་ཀྱང་མ་ཁུག་པར་བསམ་བློ་མང་པོ་བཏང་ནས་བུད་ཤིང་འཐུ་རུ་སོང་ནས་རྡོའི་སེངྒེ་ བཙལ་དགོས་སྙམ།",
      "དེ་ནས་བཟུང་ཁོས་སློག་པ་ཧྲུལ་པོ་ཞིག་གྱོན་ནས་ཉིན་རེ་བཞིན་རི་མགོར་བུད་ཤིང་འཐུ་རུ་འགྲོ་ཁུལ་བྱས་ཏེ། གྲོའི་རྩམ་པ་ཅུང་ཟད་རེ་ཁྱེར་ནས་རྡོའི་སེངྒེའི་འགྲམ་དུ་བཟས། ཁོས་དབུལ་པོ་དེས་བཤད་པ་ལྟར་ཁ་སྙན་བཤད།",
      "དེ་ལྟར་ཉིན་འགའ་སོང་ན་ཡང་འབྲས་བུ་ཅི་ཡང་མ་བྱུང་བས། ཁོར་སེམས་འཚབ་ཆེན་པོ་སྐྱེས་ཏེ་དབུལ་པོས་ཁོ་ལ་རྫུན་བཤད་པའམ། ཡང་ན་རྡོའི་སེངྒེས་ཁོ་ལ་ཡིད་མ་ཆེས་པ་ཡིན་ནམ་སྙམ། དེ་ལྟ་ནའང་གསེར་འཐོབ་ཆེད་སྐྱོ་ངལ་མེད་པར་བཟོད་སྒུག་བྱས་པ་རེད།",
      "ཉིན་ཞིག་རྡོའི་སེངྒེས་གསུང་བྱོན་ཏེ། \"བུད་ཤིང་འཐུ་བའི་ཟླ་བོ་ལགས། ཁྱོད་ཀྱིས་ང་ལ་བསྙེན་བཀུར་བྱས་པས། ཁྱོད་ལ་ཡང་འོ་བརྒྱལ་བྱུང་མ་སོང་ངམ་\"ཟེར་བར། ཁོས་རྡོའི་སེངྒེས་སྐད་ཆ་བཤད་པ་ཐོས་འཕྲལ་ཤིན་ཏུ་དགའ་ནས་སྨྲས་པ། \"ཨ་ཙི། ཨ་ཙི། འོ་བརྒྱལ། ངའི་ཁྱིམ་ཅི་འདྲའི་དབུལ་བ་ཁྱེད་ཀྱིས་མཁྱེན་པ་ལྟར་ལགས་\"ཟེར་བར།",
      "རྡོའི་སེངྒེས། \"བྲེལ་བ་མ་ལངས། སང་ཉིན་སྔ་མོ་ཁུག་མ་ཞིག་ཁྱེར་ཤོག་དང༌། ངས་ཁྱོད་ལ་ཕན་ཞིག་འདོགས་\"ཟེར་བར། \"ཁོས་ལེགས་སོ། །ལེགས་སོ། །\"ཞུས་ཏེ་ཁྱིམ་དུ་ལོ་ཕྱི་་ཉིན་སྔ་མོར་ཁོས་སྒྲོ་བ་ཤིན་ཏུ་ཆེན་པོ་ཞིག་ཁྱེར་ནས་རི་མགོར་རྡོའི་སེངྒེ་ཡོད་སར་ཕྱིན་པས།",
      "རྡོའི་སེངྒེ་ཁ་གདངས་ནས་ཁོ་ལ་གསེར་འདྲུ་རུ་བཅུག་པ་དང། ཉི་མ་མ་ཤར་སྔོན་ལག་པ་ཅིས་ཀྱང་ཕྱིར་ལེན་དགོས་པ་བརྗེད་མི་རུང་བར་བཤད། ཁོས་ཀྱང་དེ་ལྟར་བྱེད་པར་ཁས་བླངས་ནས་གསེར་དྲུས་ཏེ། ཁྱོར་བ་གང་རེ་གང་རེ་དང༌། རྡོག་པོ་རེ་རེ་བཞིན་ཁུག་མར་ བཅུག",
      "དེ་ལྟར་ཡུན་རིང་འགོར་ནས་རྡོའི་སེངྒེ་ན་རེ། \"ད་ཆོག་གམ། ཉི་མ་འཆར་ལ་ཁད་འདུག་\"ཅེས་ཟེར་བར། ཁོས\"ལེགས་སོ། །ལེགས་སོ། །ད་དུང་སྒྲོ་བའི་ཁ་གང་མི་འདུག་པས། ཁྱོར་བ་འགའ་དྲུས་ན་ཆོག་\"ཅེས་མུ་མཐུད་དུ་གསེར་དྲུས་ཏེ་གསེར་རྡོག་རེ་རེ་བཞིན་སྒྲོ་བར་བཅུག་ན་ཡང༌། སྒྲོ་བ་ཧ་ཅང་ཆེ་སྟབས་ད་དུང་མ་གང་བར་འདུག",
      "རྡོའི་སེངྒེས་སླར་ཡང་སྨྲས་པ། \"ད་དུང་འདང་མ་སོང་ངམ། ཉི་མ་འཆར་ལ་ཉེ་སོང༌།\" ཞེས་གསལ་བཤད་བྱས་ན་ཡང༌། ཁོས་ད་དུང་\"ལགས་ལགས། ད་དུང་ཅུང་ཟད་གང་མ་སོང་བས་ཁྱོར་བ་འགའ་དྲུས་ན་ཆོག\"མུ་མཐུད་དུ་དྲུས། ཁོས་རྡོའི་སེང་གེའི་མིད་པའི་ནང་ལག་པ་གཏོང་བཞིན་པའི་སྐབས། ཉི་མ་ཤར་རིའི་རྩེ་ནས་འོད་སྟོང་འཕྲོ་བཞིན་འཆར་བྱུང་བས།",
      "རྡོའི་སེངྒེའི་ཁ་ཐག་ཅེས་ཟུམ་སོང༌། ཁོས\"ངའི་ལག་པ། ལག་པ། ཨ་ཚ་\"ཞེས་འོ་དོད་ཆེན་པོས་བོས་ན་ཡང༌། རྡོའི་སེངྒེའི་ཁ་ཟུམ་སོང་བས་ཁོའི་ལག་པ་ཕྱིར་འཐེན་ཐབས་མ་བྱུང༌ངོ་། །",
      "གཏམ་དཔེ། དངོས་གྲུབ་མི་དགོས། རྫོག་མགོ་གློད་རོགས་གནང་།",
      "མཆན། སློབ་ཚན་འདི་ནི་བོད་ ཡུལ་དུ་དར་ཁྱབ་ཆེ་བའི་མི་རོ་རྩེ་སྒྲུང་ལས་བདམས་སྒྲིག་ཞུས་པ་ཡིན། སྒྲུང་འདིའི་རྩོམ་པ་པོ་མགོན་པོ་ཀླུ་སྒྲུབ་ཡིན་པར་བཤད་པ་སོགས་མི་མཐུན་པ་མང་ངོ་། །",
    ],
    englishText: [
      "Nearby a mountain there were two families: one was poor and the other rich. Every day, the head of the poor family went up to the top of the mountain to collect firewood to support the family's livelihood. When he went up the mountain, he would take a small provision of tsampa for his midday meal and by not returning home during the day he could sell enough firewood to ensure his livelihood.",
      "Since there were no people at the top of the mountain, after collecting a huge load of firewood he would take a rest right next to where there was a stone lion, and there he would eat his wheat tsampa. At the time of eating the food he put tsampa, butter and cheese down on the stone lion's plinth. When he was about to eat the food he would say, \"Elder brother Stone Lion, please have a little bit of this butter food.\" As he spoke, he offered a little bit of tsampa to the stone lion. He did this again and again over many days.",
      "One day, while saying and doing as he usually did, the stone lion replied, \"Thank you, brother. You have a big compassionate heart. Even though you yourself only have a small provision of tsampa, every day you respectfully serve me food,\" he said.",
      "Because of that, initially a feeling of fright arose in the poor man. However, gradually, without uttering any words, and with the understanding that the stone lion had no harmful intentions towards him, he calmed down and made the point: \"Elder Brother Lion, since you also have no one to look after you, my offering you a bit of tsampa is an appropriate gesture. Alas, since I am very poor, I do not have anything else to offer.\" In response the stone lion said, \"Oh, you are a very honest person. In that case, before the sun rises tomorrow morning, come here and I will give you some help. Bring a bag and I will give you something which will fill your bag,\" the stone lion said. The impoverished man answered, \"I will do as you say,\" and returned home carrying the firewood.",
      "Before the crack of dawn the following day, he took his usual tsampa bag and went up to the top of the mountain to collect firewood. When he approached the stone lion, the stone lion said, \"Brother, you have arrived!\" Only then did he remember what the stone lion had said to him the day before. He answered, \"Yes. I have arrived,\" and the stone lion replied: \"Now I will open my mouth, and if you put your hand down my throat and dig, gold will come out. Extract as much as you are able to and put it in your bag! Before sunrise you need to retrieve your hand, because my mouth will be closed when the sun rises. You must keep that in mind,\" thus he spoke. To that the man replied, \"Excellent, excellent.\"",
      "Right after that, as the stone lion opened his mouth, the man reached into it. When he began to dig, everything he drew out was gold, and immediately the bag became full. As soon as the bag was full, he said, \"Honourable elder brother Stone Lion, thank you so very much for your kindness.\" The stone lion said, \"Is your bag full? If you had brought a bigger bag, you could have taken more gold,\" he said. To that he replied, \"This is enough to last my entire life.\" And whilst lifting up the bag, he said, \"Take a look! Such a lot of gold! Won't that be enough?\" At that time the sun also rose, and so he collected firewood and went back home again.",
      "From that moment onwards, though he did not go up to the top of the mountain to collect firewood, he didn't have to worry about food and clothing since he had a lot of gold. He also acquired horses, yaks and sheep and built a new house.",
      "Since he had all the wealth he could have wished for — as for food and clothing — he had fulfilled the meaning of the saying which goes as follows: \"The yard abounds with cattle and the storehouse is brimming with grain.\"",
      "The rich neighbour saw the situation of his neighbour's household and various thoughts arose in him as follows: \"Apart from an old hairless donkey, in the past this poor person had nothing, but now suddenly he has a large house. So, did he steal or did he rob? In any case, I need to ask him in order to gain some clarity.\" So he approached the poor person's house, posing as a nonchalant person out for a stroll.",
      "On meeting the neighbour, after exchanging pleasantries, he asked him many questions such as how his household had acquired such abundance and the means he had used to obtain such wealth.",
      "Because he had an honest mind, without keeping any secrets, the poor man revealed everything about how he had obtained the gold.",
      "As soon as the rich man heard his story, he started drooling with desire and out of immense greed he became extremely impatient. He wondered why he himself had not encountered such excellent wealth, and after a sigh he questioned him precisely about how he collected firewood as well as the exact location of the stone lion. Having reached certainty on all the details, he returned home. On arriving home, he spent a sleepless night ruminating about going to collect firewood and searching for the stone lion.",
      "From that time onward, whilst wearing a tattered fur-lined sheepskin chuba, every day he pretended to go up to the top of the mountain to collect firewood, taking along a little bit of tsampa which he ate next to the stone lion. Like the poor person, he also spoke sweet words. In this manner, some days went by but nothing happened. He started to feel very worried, wondering whether or not the poor man had told him a lie or perhaps the stone lion did not believe him. Despite these concerns, keen to obtain the gold, without becoming unhappy or tiring, he persevered patiently.",
      "One day, the stone lion spoke: \"Firewood collector, my friend, since you have been serving me so reverentially, were you not troubled?\" As soon as he heard the words spoken by the stone lion, he became extremely happy and said, \"Oh dear, dear, the poverty-stricken state of my household must be evident to you.\"",
      "The stone lion replied, \"Don't be impatient! Tomorrow morning, bring a bag and I will help you.\" To that the man replied, \"Excellent, excellent!\" and saying that he went back home. Early the next morning, bringing a very big leather sack, he went up to the top of the mountain where the stone lion was. While the stone lion opened his mouth, he let him extract the gold. He said, \"You shouldn't forget that you absolutely must take your hand out before sunrise.\"",
      "Having agreed to that, he extracted the gold and put one handful after another into the bag. A long period of time elapsed when the stone lion spoke, \"Haven't you got enough now? The sun is about to rise.\" \"Excellent, excellent! The leather bag is still not full so it is a good idea to extract a few more handfuls.\" He continually took out more and more pieces of gold, but even though he put each lump of gold into the bag, it still wasn't full because the bag was so extremely big.",
      "The stone lion again said, \"Isn't that enough yet? The sun is about to rise.\" Despite making himself clear, the man again said, \"Excellent, excellent! It's still not quite full so I can still take a bit more,\" so he kept on and on. While he was stretching his hand down into the throat of the stone lion, the sun rose above the summit of the eastern snow mountain, radiating thousands of rays. The stone lion's mouth closed with a snap. \"Ouch! My hand, my hand!\" he cried out in pain, but because the mouth of the stone lion had closed, there was no way to withdraw it from the mouth.",
      "Endnote: As for this lesson, it was especially selected and edited from a very large volume of fables called \"Playful Corpses\" which is very popular in Tibet. There are many contradictory narratives as to who the author of this volume is — one states that it is the Lord Protector Nagarjuna.",
    ],
  },
  {
    slug: "potala-palace",
    tag: "Historical Tale",
    minutes: 10,
    tibetanTitle: "ཕོ་བྲང་པོ་ཏ་ལ།",
    englishTitle: "The Potala Palace",
    description:
      "The Potala Palace is an ancient and wondrous edifice of world-renowned architecture. It arose through the vision of a great king and the devotion of an entire people.",
    image: "/stories/story-potala.jpg",
    moral: "Vision endures when guided by devotion and service to others.",
    tibetanText: [
      "ཕོ་བྲང་པོ་ཏ་ལ་ནི་འཛམ་གླིང་ནང་སྙན་གྲགས་ཆེ་བའི་གནའ་བོའི་བཟོ་སྐྲུན་ངོ་མཚར་ཅན་ཞིག་ཡིན་ཞིང་། དེ་ནི་བོད་རིགས་མི་མང་ཐུན་མོང་གི་བློ་གྲོས་ཀྱི་རྩལ་ལས་གྲུབ་པ་ཞིག་ཡིན། རྩོམ་ཡིག་འདི་ཁ་གསལ་ཞིང་གོ་བདེ་བས་ཕོ་བྲང་པོ་ཏ་ལའི་འཛུགས་སྐྲུན་གྱི་བརྒྱུད་རིམ་དང་། དེ་དང་འབྲེལ་བའི་ལོ་རྒྱུས་དང་མི་སྣ། ཕོ་བྲང་གི་ཁྱད་ཆོས། གྲུབ་ཆ། དོན་སྙིང་བཅས་གསལ་བཤད་བྱས་ཡོད།",
      "༄༅། ། པོ་ཏ་ལ་ཞེས་པ་ནི་ལེགས་སྦྱར་གྱི་སྐད་ཟུར་ཆག་པ་ཡིན་ལ། བོད་སྐད་དུ་རི་བོ་གྲུ་འཛིན་ཞེས་ཟེར། བོད་གངས་ཅན་གྱི་ཡུལ་དབུས་ཀྱི་གྲོང་ཁྱེར་ལྷ་སར་འགྱིང་ཉམས་ལྡན་པའི་གླང་ཆེན་འཕྲེད་ཉལ་ལྟ་བུའི་རི་ཞིག་ཡོད། རི་དེ་བོད་ཀྱི་བཙན་པོ་ལྷ་ཐོ་ཐོ་རི་གཉན་བཙན་གྱི་སྒྲུབ་གནས་ཤིག་ཡིན། དེའི་རྗེས་སུ་བོད་ཀྱི་བཙན་པོ་ཁྲི་ཐོག་༣༣ པ་ཆོས་རྒྱལ་སྲོང་བཙན་སྒམ་པོ་དགུང་ལོ་བཅུ་གསུམ་པའི་ཐོག་རྒྱལ་སྲིད་ཀྱི་ཁྲི་ལ་མངའ་གསོལ་ཞུ་སྐབས། བོད་ཀྱི་རྒྱལ་ས་ཡར་ཀླུང་དུ་ཡོད། དེ་ནས་ཡུན་རིང་མ་འགོར་བར་དམར་པོ་རིར་རྒྱལ་ས་སྤོས། ཕྱི་ལོ་༦༤༩ ལོར་སྲོང་བཙན་སྒམ་པོས་དམར་པོ་རིའི་སྟེང་དུ་ཕོ་བྲང་དཀར་པོ་ཞེས་པ་གསར་བཞེངས་མཛད།",
      "དེང་སང་གི་པོ་ཏ་ལའི་ནང་གི་ཆོས་རྒྱལ་སྒྲུབ་ཕུག་ཅེས་པར་སྲོང་བཙན་གྱིས་སྒྲུབ་པ་མཛད་ནས་བཞུགས་མྱོང་ཡོད། དེ་ནས་ད་ལྟའི་བར་མི་ལོ་ཆིག་སྟོང་བཞི་བརྒྱ་ཟིན་ལ་ཉེ་བ་ཙམ་སོང་ཡོད། ཕྱིས་སུ་བལ་བཟའ་ཁྲི་བཙུན་གྱིས་དམར་པོ་རིར་ཆོས་རྒྱལ་སྲོང་བཙན་སྒམ་པོས་བཞེངས་པའི་ཕོ་བྲང་དཀར་པོ་རྒྱ་བསྐྱེད་གནང་སྟེ། མཁར་དགུ་བརྒྱ་དགུ་བཅུ་གོ་དགུ་དང་། རྩེའི་རྒྱལ་པོའི་དབུ་མཁར་བརྩིས་པས་སྟོང་ཐམ་པ། མཐའ་སྐོར་ལྕགས་རི་དང་བཅས་པ་གསར་བཞེངས་མཛད། རྗེས་སུ་དུས་དབང་གིས་རྐྱེན་པས་ཉམས་ཆགས་བྱུང་ཡོད། ཡིན་ནའང་འཕགས་པ་ལྷ་ཁང་དང་། ཆོས་རྒྱལ་སྒྲུབ་ཕུག་གི་ནང་རྟེན་ཆོས་རྒྱལ་སྲོང་བཙན་སྒམ་པོ་དང་། རྒྱ་བཟའ་ཀོང་ཇོ། བལ་བཟའ་ཁྲི་བཙུན། མོང་བཟའ་ཁྲི་ལྕམ། སྲས་གུང་རི་གུང་བཙན། བློན་ཆེན་མགར་སྟོང་བཙན། ཐོན་མི་སཾབྷོཊ་སོགས་ཀྱི་སྐུ་བརྙན་བཅས་ལ་ཉམས་ཆག་མེད་པར་རྩེ་ཕོ་བྲང་ཆེན་པའི་ནང་དུ་ད་ལྟའང་མཇལ་རྒྱུ་ཡོད། སྐུ་བརྙན་འདི་རྣམས་བོད་ཀྱི་ལོ་རྒྱུས་ལྡན་པའི་རྩ་ཆེའི་ཤུལ་དངོས་ཤ་སྟག་ཡིན།",
      "ཏཱ་ལའི་བླ་མ་སྐུ་ཕྲེང་ལྔ་པས་བོད་ཆོལ་ཁ་གསུམ་གྱི་ཆབ་སྲིད་ཀྱི་འགན་དབང་བཞེས་རྗེས། ཕྱི་ལོ་༡༦༤༥ ལོ་ད་ལྟའི་ཕོ་བྲང་དམར་པོའི་རྨང་གཞི་གསར་འཛུགས་གནང་བ་དང་། དུས་དེ་ནས་བཟུང་ཕོ་བྲང་པོ་ཏ་ལ་དེ་ཏཱ་ལའི་བླ་མ་སྐུ་ཕྲེང་རིམ་བྱོན་བཞུགས་སའི་ཕོ་བྲང་དང་། བོད་གཞུང་དགའ་ལྡན་ཕོ་བྲང་གི་ཆབ་སྲིད་ཀྱི་ལྟེ་གནས་ཤིག་ཏུ་གྱུར། རྒྱལ་མཆོག་སྐུ་ཕྲེང་ལྔ་པ་དགོངས་པ་རྫོགས་རྗེས། སྡེ་སྲིད་སངས་རྒྱས་རྒྱ་མཚོས་ཕྱི་ལོ་༡༦༩༠ ནས་བཟུང་ལོ་བཞིའི་རིང་སྔར་གྱི་ཕོ་བྲང་དཀར་པོ་ལ་སླར་ཡང་ཞིག་གསོ་མཛད་པ་དང་། དེའི་ཐོག་རྒྱ་ཆེ་བའི་ཕོ་བྲང་དམར་པོ་གསར་དུ་འཛུགས་སྐྲུན་དང་རྒྱ་བསྐྱེད་གནང་བ་བཅས་ད་ལྟའི་ཕོ་བྲང་གི་བཟོ་བཀོད་ཤིན་ཏུ་ལེགས་པ་འདི་བྱུང་བ་རེད། ད་ལྟའི་ཕོ་བྲང་པོ་ཏ་ལར་ཐོག་བརྩེགས་བཅུ་གསུམ་ཡོད་པ་དང་། མཐོ་ཚད་ཕི་ཌི་༡༡༠ རྒྱ་ཁྱོན་ལ་ཕི་ཌི་གྲུ་བཞི་མ་ཆིག་འབུམ་སུམ་ཁྲི་༡༣༠༠༠༠ ལྷག་ཡོད། དེའི་ཕྱི་ནང་གི་འཛུགས་སྐྲུན་ལ་ཁྱད་ཆོས་ཆེན་པོ་གསུམ་ཡོད་པ་ནི།",
      "༡) ས་ཡོམ་དང་། དྲག་ཆར། རླུང་ཆེན་པོ་སོགས་རང་བྱུང་གི་གནོན་པས་མི་ཚུགས་པ་སྲ་ཞིང་བརྟན་པ་རྡོ་རྗེ་ཕ་ལམ་ལྟ་བུ་ཞིག་ཡིན།",
      "༢) མཐོ་ཞིང་བརྗིད་ཉམས་ཆེ་ལ་ཡིད་དུ་འོང་བ།",
      "༣) བོད་ཀྱི་ཐུན་མོང་མ་ཡིན་པའི་ཁྱད་ཆོས་དང་། སྒྱུ་རྩལ་གྱི་ཉམས་དང་ལྡན་པ་བཅས་ཡོད།",
      "ཕོ་བྲང་ཆེན་པོ་པོ་ཏ་ལའི་ནང་ཏཱ་ལའི་བླ་མ་སྐུ་ཕྲེང་རིམ་བྱོན་གྱི་སྐུ་གདུང་ཁག་དང་། གཞན་ཡང་འཕགས་པ་ལོ་ཀེ་ཤྭ་ར་སོགས་བྱིན་རླབས་ཤིན་ཏུ་ཆེ་ཞིང་ལོ་རྒྱུས་ལྡན་པའི་སྐུ་གསུང་ཐུགས་རྟེན་གྲངས་མེད་བཞུགས་པའི་ལྷ་ཁང་དང་། དེ་བཞིན་གཟིམ་ཆུང་། ཚོམས་ཆེན། ཡིག་ཚང་། གྲྭ་ཤག དཔེ་མཛོད། སློབ་གྲྭ། མཛོད་ཁང་། ཁྲིམས་ཁང་། ཁྱམས་ར་སོགས་མདོར་ན་ཆ་ལགས་ཕུན་སུམ་ཚོགས་པའི་གྲོང་སྡེ་ཆེན་པོ་ལྟ་བུ་ཞིག་ཡོད།",
      "ངོ་མཚར་གྱི་བཀོད་པས་ཡོངས་སུ་མཛད་པའི་ཕོ་བྲང་ཆེན་པོ་པོ་ཏ་ལ་འདི་ཉིད་ཀྱི་བཟོ་བཀོད་དང་། མཐོ་ཚད། ནང་གི་བརྐོས་རྒྱན། ལྡེབས་རིས་སོགས་གང་གི་ཐད་ནས་ལས་ལ་བརྩོན་ཞིང་། སྙིང་སྟོབས་ཆེ་བའི་བོད་མིའི་འགྲན་ཟླ་བྲལ་བའི་བློ་གྲོས་ཀྱི་ཉིང་བཅུད་དང་། འཛམ་གླིང་ནང་ཆེས་སྙན་གྲགས་ཆེ་བའི་གནའ་བོའི་འཛུགས་སྐྲུན་ཞིག་ཀྱང་ཡིན་ནོ། །",
      "འབྲོག་གླུ།",
      "ནམ་མ་ལངས་ཉི་མ་ཤར་འདྲ་དེ། ། རྩེ་ཕོ་བྲང་རྒྱ་ཕིབས་སེར་པོ་རེད།",
      "ས་མ་རུབ་སྐར་གྲལ་སྒྲིག་འདྲ་དེ། ། གཙང་གཞིས་རྩེའི་སྒོ་དང་སྒེའུ་ཁུང་རེད།།",
    ],
    englishText: [
      "The Potala Palace is an ancient and wondrous edifice of world-renowned architecture. It arose through the Tibetan people's ingenious skill and collaboration. This article is very clear and easy to understand, showing coherently the process of its construction, the people connected to the palace throughout its history, as well as its features, different elements and the arrangement of the various buildings; clarification of its significance is also included.",
      "The name Potala is a botched translation of a word borrowed from the Sanskrit. In Tibetan it is called the mountain that supports a ship. In Lhasa, a city which lies in the centre of Tibet, the Land of the Snows, there is a mountain which looks like an elephant lying on its side in an awe-inspiring pose. That mountain was a sacred meditation site of King Lhatotori Nyentsen. Later on, at the time of the enthronement of the 33rd emperor, the Dharma King Songtsen Gampo at the age of 13, the capital of Tibet was in Yarlung. Not long after that, the capital was moved to Red Mountain.",
      "In 641, Songtsen Gampo newly constructed a palace called White Palace on top of Red Mountain. Within today's Potala Palace there is a place called The Dharma King's Meditation Cave which is where Songtsen Gampo used to abide to engage in meditation. Since then, up until now almost 1,400 years have passed.",
      "White Palace built by Songtsen Gampo on Red Mountain, was later extended by Belsa Tritsun who built another 999 rooms, and together with the king's apartment at its crest, there were now a total of exactly 1000 rooms. The palace and other structures were all enclosed by a walled rampart.",
      "Through the ravages of time the building deteriorated. However, that was not the case for the Temple of Avalokiteshvara and the cave of the Dharma Kings which contain holy objects including statues of the dharma king Songtsen Gampo, the Chinese Queen, Kongjo, the Nepali Queen, Tritsun and the Throne Queen Mongza; the Prince Gungri Gungtsen, the Prime Minister Gar Tongtsen, Thonmi Sambhota and so forth. Those statues can still be seen today at the top of the great palace. These uniquely precious relics are all steeped in Tibetan history.",
      "After the Fifth Dalai Lama took on the political responsibility for the three provinces of Tibet, the foundations of the current Red Palace were newly laid in 1645. From that time onwards, the Potala Palace became the residence for the successive line of reincarnations of the dalai lamas, but it also became the political centre for the Tibetan government, Gaden Phodrang. After the passing away of the Great Fifth, and starting in 1690 and over the next four years, the Regent Sangye Gyatso again renovated the previous White Palace. In addition, the vast Red Palace was newly reconstructed and extended. All these combined to give rise to the extraordinarily beautiful design of the current palace.",
      "The current Potala Palace has 13 floors, a height of 110 meters and covers an area of more than 130,000 sq meters. The external and internal construction has three excellent qualities:",
      "1) Not being in an area prone to natural disasters such as earthquakes, storms, strong winds etc., thus it is like a firm and strong diamond.",
      "2) Tall, majestic, and enchantingly beautiful.",
      "3) Endowed with Tibetan artistic elegance, unique Tibetan qualities, and so forth.",
      "Inside the vast Potala Palace are various relic remains of the successive dalai lamas and moreover there are temples in which countless historical and very blissful representations of the body, speech and mind of Arya Avalokiteshvara reside, as well as those of other deities.",
      "Likewise, there are chambers, a great hall, offices, monks' cells, a library, a school, store rooms, courts, courtyards and so forth. In brief, the buildings within its enclosure are like a vast prosperious citadel.",
      "This great Potala Palace, completely beautified by its magnificent design, its height and form, its decorative ornamentation, murals, and so forth convey the essence of wisdom of the incomparable, industrious and resolute Tibetan people. It is one of the most famous ancient constructions in the world.",
      "Nomadic Song: \"The golden roof of the Potala Palace is like the sun before dawn. The doors and windows of the Shigatse Palace are like a row of stars before nightfall.\"",
    ],
  },
  {
    slug: "wealth-of-nor",
    tag: "Cultural Tale",
    minutes: 12,
    tibetanTitle: "ནོར།",
    englishTitle: "The Wealth of Nor",
    description:
      "As for 'nor' — referring to yak and dri cattle — they inhabit the cooler regions of the Himalayan foothills and are the very foundation of Tibetan pastoral life and prosperity.",
    image: "/stories/story-yak.jpg",
    moral: "True wealth is that which sustains a whole way of life.",
    tibetanText: [
      "སྤྱིར་ནོར་ཞེས་པའི་ཐ་སྙད་འདི་གོ་དོན་མང་ནའང་སྐབས་སུ་བབ་པ་འབྲི་གཡག་གཉིས་ལ་གོ་དགོས། རྩོམ་ཐུང་འདིར་ནོར་གྱི་ཁྱད་ཆོས་དང་། བྱེད་ནུས། ཕན་ཐོགས་གསལ་བཤད་བྱས་པའི་རྩོམ་ཡིག་ཅིག་ཡིན། གཙོ་བོ་གནད་དོན་གང་དག་ལ་གསལ་བཤད་བྱས་ཡོད་པ་གསལ་རྟོགས་དགོས།",
      "༄༅། །ནོར་ནི་མདོ་དབུས་མཐོ་སྒང་དང་། དེའི་ཉེ་འདབས་ཀྱི་འབྲས་འབྲུག་བལ་གསུམ་སོགས་བསིལ་བའི་ས་ཁུལ་དུ་གནས་པ་ཡིན། རྒྱུས་མངའ་མེད་པའི་སྐྱེ་བོ་ཞིག་གི་ངོས་ནས་བརྗོད་ན། དེ་ནི་སུག་བཞི་ཐུང་ལ་སྦོམ་པ་དང་ལུས་སྐྱེས་ཀྱི་སྤུ་རིང་བ། ཆེ་ཞིང་འབུར་དུ་ཐོན་པའི་མིག་ཟུང་། རྩ་བ་སྦོམ་ལ་རྩེ་མོ་རྣོབ་འི་གཞུའི་དབྱིབས་ཅན་གྱི་རྭ་ཅོ་ཆ་གཅིག་ལྡན་པ་སོགས་ལྷ་ན་མི་སྡུག་པའི་སེམས་ཅན་ཐ་གྲས་ཤིག་ཡིན་པའི་སྣང་བ་འཆར་སྲིད། འོན་ཀྱང་འགྲོགས་འདྲིས་དམ་པོ་ལྡན་པ་དང་། རྒྱུས་མངའ་ཆེ་བའི་སྐྱེ་བོ་ཞིག་གི་ངོས་ནས་བརྗོད་ན་དེ་ནི་སེམས་ཅན་གྱི་སྤྱིར་བཏང་ཞིག་གཏན་ནས་མ་ཡིན་པའི་ངེས་པ་གཏིང་དུ་ཚུགས་པ་སྐྱེ་ངེས། དོན་ལ་གཟུགས་ཆགས་ཚུལ་དོ་མཉམ་ཞིང་མིག་དང་རྣ་ཡང་ཤིན་ཏུ་མཛེས། གནག་ཅིང་སྣུམ་ལ་ཐུར་དུ་དཔྱངས་པའི་རྩིད་པ་དང་། ལུས་ཡོངས་སུ་ཁྱབ་པའི་ཁུ་ལུ། དེ་ཡི་དཀྱི་ལ་ཐར་ཐོར་དུ་སྐྱེས་པའི་གྲ་ཁ། རྩུབ་ལ་རིང་བའི་རྔ་མ་བཅས་ནི་རང་བྱུང་ནམ་ཟླ་མཚམས་པའི་གྱོན་ཆས་དང་ཕུལ་དུ་བྱུང་བའི་རྒྱན་ཞིག་ཡིན། རྩ་ནས་རིམ་བཞིན་རྩེ་ཡི་བར་ལ་ཕྲ་བར་གྱུར་ཅིང་། རྩ་བ་བརྟན་པ་དང་རྩེ་མོ་རྣོ་ལ་མཉམ་པོར་འགྲེང་ཞིང་ཕྱིར་དགྱེ་བའི་རྭ་ཅོ་ཟུང་དང་། སུག་བཞིའི་རྨིག་པ་ཆ་བཟི་ནི་སྲ་ཞིང་མཁྲེགས་པས་རང་སྲུང་གི་གོ་ཆ་ཞིག་ཡིན།",
      "བོད་གངས་ཅན་གྱི་ཡུལ་འདིར་ནོར་ནི་ཁལ་བཀལ་ནས་རུ་སྤོ་བ་དང་ཆུ་ལེན་པ། བྱང་ཚྭ་དབུས་ལ་འདྲེན་པ། དབུས་འབྲུ་བྱང་ལ་དབོར་བ་སོགས་འགྲིམ་འགྲུལ་གྱི་ཡོ་བྱད་དང་། ས་ཞིང་རྨོ་འདེབས་བྱེད་པས་མཐོ་སྒང་གྱི་གྲུ་གཟིངས་ཞེས་དོན་མཐུན་གྱི་མིང་སྙན་མོ་ཞིག་བཏགས་ཡོད། འབྲི་ཡི་འོ་མ་ནི་རེག་བྱ་འཇམ་པ་དང་། རོ་མངར་བ། བཅུད་ཆེ་བ། ད་དུང་དེ་ལས་མར་དང་། ཞོ། ཕྱུར་བ་རིགས་འདྲ་མིན་བཟོས་ཆོག ནོར་གྱི་རྕིད་པ་དང་། ཁུ་ལུ། གྲ། རྔ་མ་བཅས་ཀྱིས་ཐག་ཐིག་སྐུད་གསུམ་དང་། ཕྱ་ར། སྒྱེ་མོ་བཟོ་བ། ལྕི་བས་མེ་ཤིང་བྱེད་པ་བཅས་མདོར་ན་རྒྱུན་གཏན་འཚོ་བར་མཁོ་བའི་བང་མཛོད་ལྟ་བུ་ཡིན། གླང་པོ་ཆེ་ཤི་ན་གསེང་སྲང་བརྒྱ་དང་མ་ཤི་ནའང་གསེར་སྲང་བརྒྱ་ཟེ་བ་བཞིན། ནོར་ཞིག་ཤི་བ་དང་བསད་པ་ཡིན་ན་ཡང་། ཤ་ནི་རོ་བཅུད་ཆེ་བ། ཀོ་བ་ལྷམ་དང་། སྒྲོ་བ། འབྲེང་བ་བཟོ་བ། རུས་པ་དང་རྭ་ཅོས་རྒྱན་ཅ་དང་ཡོ་ཆས་འདྲ་མིན་བཟོས་ཆོག མདོ་དབུས་མཐོ་སྒང་དུ་ནོར་ཧ་ཅང་མང་ན་ཡང་ས་གཞན་དུ་དཀོན་པའི་ཕྱིར་དངོས་གནས་བོད་ཀྱི་ཐུན་མོང་མ་ཡིན་པའི་ཁྱད་ནོར་རྩ་ཆེན་ཞིག་ཡིན།",
      "གཏམ་དཔེ། མགོ་ནང་བརྟེན་ས་སྤུ་ནག ། སྤུ་ནག་བརྟེན་ས་སྤང་རྩྭ ། །",
    ],
    englishText: [
      "As for \"nor\" – referring to yak and dri cattle – they inhabit the cooler regions of the Himalayan foothills including in Sikkim, Bhutan, Nepal and other areas bordering the high Tibetan plateau [which comprises Amdo, Kham and Ü Tsang].",
      "Speaking from the point of view of a person who doesn't have any familiarity with them, the nor cattle are long-haired with four short exceptionally stout limbs and two large protruding eyes. Amongst other things, they are equipped with a pair of bow-shaped horns with thick roots and pointed tips. Observing these many features, one might conclude they are lowly creatures which are unpleasant to the eye.",
      "However, if you are speaking from the point of view of a person who is familiar with – and has close ties with – the \"nor\" then you will definitely develop a deeply-rooted understanding of these unique animals.",
      "Nor have well-proportioned bodies and particularly beautiful eyes and ears. The undercoat covering the entire body is called \"Khu lu\" [ground hair] and the hair that grows downwards, \"rTsi pa, [guard hair] is dark and silky. The \"Dra kha\" is the hair which grows in random clumps in the central areas of the body and the tail is of long, coarse hair. All these aspects of the coat are like clothes that are adaptable to the changing seasons, as well as being a crowning glory. From a stable base, a pair of horns slowly grow evenly upwards thinning towards the sharply-pointed tips pointing towards the back. The hooves of the four limbs which are very hard and strong, are a weapon of self-defense.",
      "In this land of the snows the \"nor\" are used for carrying loads, moving the nomadic encampments, fetching water as well as transporting salt from the north to the central region as well as grain from there back up north and so forth, as well as ploughing and sowing the fields. Because of this they are fittingly known by the pleasantly sounding name, the \"ships\" of the high plateau. The milk of the female nor is soft in texture and sweet to the taste; it is most nutritious. Moreover, various kinds of foods including butter, yoghurt and cheese are made from it.",
      "From the ground hair, the clumping hair and the tail hair, thick rope, string and fine thread are made, respectively; thick curtains and woven bags are also made. Their dung provides a source of fuel. In short, this animal is a treasure trove vital for people's day-to-day livelihood.",
      "As the saying goes, if an elephant dies, it is worth 100 ounces [2.8kg] of gold; even if it doesn't [die], it is still worth the same. Likewise, even if it were to die or be killed, a nor's meat is very tasty and nutritious and from its hide, shoes, leather bags and rope can be made. From the horns and the bones, various tools and ornaments are fashioned. Although nor are abundant on the Tibetan high plateau and lowlands, they are mostly considered to be an asset of the high plateau, most unique and invaluable because of their scarcity in other areas.",
      "A Proverb",
      "\"Dark-headed Tibetans depend on the dark-haired animal.",
      "The dark-haired animals depend on the grasslands.\"",
    ],
  },
  {
    slug: "audacious-uncle",
    tag: "Fable",
    minutes: 7,
    tibetanTitle: "ཨ་ཞང་ཧམ་ཆེན།",
    englishTitle: "The Audacious Uncle",
    description:
      "A poor family struggles with hardship until a generous uncle appears with a magical gift — a pair of boots that turns every step into gold. But greed leads to tragedy.",
    image: "/stories/story-audacious-uncle.jpg",
    moral: "Greed, once unleashed, buries the one who cannot stop.",
    tibetanText: [
      "༄༅། །ཁྱིམ་ཚང་ཞིག་ལ་མ་བུ་གཉིས་ཡོད་པ་རེད། མ་བུ་གཉིས་འཚོ་བའི་འཁོས་འབྱོར་ཧ་ཅང་དབུལ་ཞིང་གཉེན་ཚན་ཡང་ཨ་ཞང་གཅིག་རང་ལས་མེད། ཉིན་ཞིག ཨ་མ་ལགས་དེ་ཡུན་རིང་བསྙུངས་ཏེ་འདས་གྲོངས་སུ་སོང་བས་བུ་དེ་འཚོ་བའི་ཐད་དཀའ་ངལ་ཆེན་པོ་བྱུང་སྟེ་ཨ་ཞང་སར་དངུལ་ཕྲན་བུ་གཡར་དུ་ཕྱིན་པ་རེད། ཨ་ཞང་གིས་དངུལ་གཡར་རྒྱུ་ལྟ་ཅི་དེ་ལས་ལྡོག་སྟེ་ཨ་མ་ལགས་གྲོངས་ཁར་གསེར་དངུལ་འདྲ་སྦས་ཡོད་པའི་ཁ་ཆེམས་བཞག་ཡོད་མེད་སྐོར་སྐད་ཆ་དྲིས་ནས་ཚུར་ཟ་སེམས་བྱས། ཧ་ལས་པའི་གནས་ཚུལ་དེ་མཐོང་བས་བུ་དེ་སེམས་པ་སྐྱོ་བཞིན་ལོག་འགྲོ་སྐབས་ལམ་བར་དུ་རྡོ་ཡི་སེང་གེ་ཞིག་དང་ཐུག་པ་རེད། སེང་གེ་དེས་ \"ཁྱོད་སེམས་སྡུག་ཆེན་པོ་དེ་འདྲ་བྱེད་དོན་ཅི་ཡིན་ནམ་\" ཞེས་དྲིས་པར། བུ་དེས་སྔར་གྱི་ལོ་རྒྱུས་རྣམས་ཞིབ་ཏུ་བཤད། རྡོ་སེང་དེས། ཁོ་ལ་ལྷམ་ཅ་གཅིག་གནང་སྟེ། \"ལྷམ་འདི་གྱོན་ནས་གོམ་པ་གཅིག་ལས་ལྷག་འགྲོ་མི་རུང་།\" ཞེས་གསུངས།",
      "དེ་ནས་ཁོ་ནང་དུ་ལོག་ནས་ལྷམ་གྱོན་ནས་གོམ་པ་གཅིག་ཕྱིན་པས། གོམ་པ་གང་གི་ས་ཐམས་ཅད་གསེར་དུ་གྱུར་པས། ཁོས་གསེར་དེས་རྟ་ནོར་ལུག་གསུམ་དང་། ས་ཞིང་། ནང་ཆས། གཡོག་ཕོ་མོ་བཅས་ཉོས་པ་རེད། བུ་དེ་གློ་བུར་དུ་ཕྱུག་པོར་གྱུར་པའི་གནས་ཚུལ་དེ་ཨ་ཞང་གིས་གོ་བས། ལམ་སང་བུའི་མདུན་དུ་བརྒྱུགས་ནས་ཞུ་བ་འཐེན་བཞིན་དཔལ་འབྱོར་དེ་དག་གང་ནས་བྱུང་མིན་དྲིས་པར། བུ་དེས། སྔར་གྱི་ལོ་རྒྱུས་རྣམས་དྲང་པོར་ཞུས།",
      "ཨ་ཞང་དེས་ཚ་བོ་ལ་ \"ལྷམ་དེ་ཐེངས་གཅིག་གཡར་རོགས་གནང་།\" ཞེས་པུས་མོ་གཉིས་ས་ལ་བཙུགས་ནས་ཞུ་བ་འཐེན་པ་རེད། བུ་དེས་ཨ་ཞང་ལ་སྙིང་རྗེ་ནས་ལྷམ་དེ་གཡོར་བཞིན་ \"ཨ་ཞང་ལགས་ལྷམ་འདི་གྱོན་ནས་གོམ་པ་གཅིག་ལྷག་འགྲོ་མི་ཉན་གསུང་གི་འདུག\" ཅེས་ཞུས་ཀྱང་། ཨ་ཞང་གིས་ཁ་ནས། \" ཡ། ཡ། ཤེས་སོང་། ཤེས་སོང་། \" ཟེར་བཞིན་གོམ་པ་མང་པོ་བརྒྱབ་པ་ན། གོམ་པ་བརྒྱབ་ཤུལ་ཚང་མ་གསེར་གྱིས་གང་བ་ཨ་ཞང་དགའ་ཐག་ཆོད་ནས་གོམ་པ་མགྱོགས་སུ་བཏང་། བུ་དེས་ \"ཨ་ཞང་། ད་མ་རྒྱུགས་\" ཞེས་ཅི་ཙམ་ཞུས་ཀྱང་ཨ་ཞང་ཁ་ནས། \"ཡ། ཡ། ཤེས་སོང་། ཤེས་སོང་། \" ཟེར་བཞིན་བརྒྱུགས་བརྒྱུགས་པས་གློ་བུར་དུ་གསེར་རི་ཆེན་པོ་ཞིག་ཆགས་ཏེ་ཨ་ཞང་དེའི་འོག་ཏུ་མནན། དེ་ནས་བུ་དེས་གྲོང་པ་ཁྱིམ་མཚེས་ཚང་མ་སྐད་བཏང་སྟེ་གསེར་རི་དེ་བྲུས་ནས་བལྟས་པའི་ཚེ། ཨ་ཞང་དེ་ཤི་ལ་ཁད་དུ་ཡོད་ཀྱང་། ད་དུང་ཁ་ནས། \"ངའི་གསེར། ངའི་གསེར། \" ཞེས་ལབ་རྡོལ་བྱེད་བཞིན་གྲོངས། མི་རྣམས་ཀྱིས་ཁོ་པའི་ཕུང་པོ་གསེར་རི་དེའི་འོག་ཏུ་སྦས་པ་རེད། ཕྱི་ཉིན་གསེར་རི་དེ་ས་དམར་གྱི་འདམ་རི་ཞིག་ཏུ་གྱུར་འདུག",
      "གཏམ་དཔེ།",
      "མགོ་གསེར་སྐུས་བཅག་དང་དངུལ་སྐུས་བཅག ། ཁམས་བྱིིན་རླབས་མེད་པ་འདྲ་འདྲ། ། དམའ་ཉེ་ཡས་ཕབ་དང་དགྲ་ཡས་ཕབ། ། ཁྲེལ་དྲེག་པ་མེད་པ་འདྲ་འདྲ།",
    ],
    englishText: [
      "Once there was a family consisting of a destitute mother and her son who lacked even basic necessities and as for relatives, there was just one maternal uncle. One day, after a long illness, the mother passed away. Subsequently, the boy, having undergone many difficulties trying to make ends meet, went to his uncle's place to borrow a small amount of money.",
      "Not only did his uncle refuse to lend the boy money, but instead, the uncle asked whether or not his mother had uttered any final words on her deathbed concerning any concealed silver and gold. It was clear that having questioned the boy in this way, the uncle had the intention of taking advantage of the situation.",
      "Having endured such an upsetting encounter, the boy was saddened. Whilst on his way back home, he came upon a stone lion. The stone lion asked, \"What is the reason for such sadness?\" In answer to that question the boy recounted his story in detail.",
      "The stone lion then bestowed a pair of shoes upon him saying, \"After putting these on, you shouldn't take more than one step\". Then he returned home and wore the shoes and took one step. Thereafter, all the soil within that one step turned into gold.",
      "Consequently, with that gold he bought horses, cattle, sheep and fields, household goods including male and female servants. When the uncle heard about the boy suddenly becoming rich, he immediately ran up to the boy and humbly enquired where he had received all that wealth from. In response, the boy honestly narrated the previous events.",
      "\"Please lend me those shoes once!\" requested the uncle to the boy whilst bent down on one knee. Out of compassion for his uncle whilst handing him the shoes, he said, \"Respected uncle, I was told that one shouldn't take more than one step in these shoes\". Thus, he spoke.",
      "However, the uncle mumbled, \"Yes, yes I know, I know\", saying that, as he took step after step, each footprint filled with gold and as a result of that the uncle became overjoyed and quickened his pace. The boy said, \"Uncle, stop running now!\", but however much he requested, his uncle continued to blabber, \"Yes, yes, I've understood, I've understood\", while continuing to run, and as a result, suddenly a big golden mountain formed burying his uncle underneath.",
      "Then the boy called upon all the village neighbours to dig into the golden mountain and when they found him although he was on the verge of death he was still blabbering loudly, \"My gold, my gold!\" and he died while uttering those words. The people buried his corpse under the golden mountain. By next day the golden mountain had become a mountain of red earth.",
      "Moral of the story:",
      "Whether your head is crushed by either a statue made of gold or silver, The outcome – devoid of the aspect of blessing – is the same. Whether you are ridiculed by either a friend or a foe, The outcome – devoid of any pride nor shame – is the same.",
    ],
  },
  {
    slug: "sunday-pondering",
    tag: "Personal Reflection",
    minutes: 8,
    tibetanTitle: "གཟའ་ཉི་མའི་བསམ་གཞིག",
    englishTitle: "A Sunday Pondering",
    description:
      "A reflective moment between a student and teacher about progress, aspiration, and the path to achievement.",
    image: "/stories/story-sunday-pondering.jpg",
    moral: "True pride is earned — study today so your people may soar tomorrow.",
    tibetanText: [
      "ཁ་སང་ང་དང་དགེ་རྒན་དབང་མོ་གཉིས་སློབ་གྲྭའི་གཡས་ཟུར་གྱི་ཟམ་པའི་ཁར་འཆམ་འཆམ་དུ་བསྐྱོད། ལ་ཁའི་ཉི་མ་ནི་གསེར་མདོག་གི་ལྒང་བུ་ཞིག་དང་འདྲ་བར་ནུབ་རིའི་ཕྲག་ཏུ་ཡིབ་ལ་ཉེ། ཁོར་ཡུག་ཡོངས་སུ་འབྲོག་པའི་རྩྭ་ཐང་བཞིན་འཇམ་ཐིང་ངེར་ཡོད་པ་དེ་ནི། གཟའ་ཉི་མ་གུང་གསེང་ཡིན་པ་དང་། རླངས་འཁོར་གྱི་འགྲུལ་སྐྱོད་ཧ་ཅང་ཉུང་བས་རེད། སློབ་གྲྭའི་གཡས་ཟུར་གྱི་ཇ་ཁང་ནང་། རྒྱ་གར་བ་རྒན་གཞོན་མང་པོ་ཞིག་གིས་བརྙན་འཕྲིན་ལ་ལྟ་བཞིན་དགའ་བསུའི་ཐལ་མོ་རྡེབ་པ་དང་། ཀི་ལྡིར་བྱེད་པ། གནམ་ལ་མཆོངས་པ་སོགས་ལ་བལྟས་ན། ཁོང་ཚོར་ཧ་ཅང་ཡིད་ཚིམས་པའི་དོན་དག་ཅིག་བྱུང་ཡོད་ཤས་ཆེ།",
      "སྐབས་དེར། རྒན་དབང་མོས་ངོ་ཤེས་རྒྱ་གར་བ་ཞིག་ལ་གནས་ཚུལ་དྲིས། རྒྱ་གར་བ་དེས་ཤིན་ཏུ་སྤྲོ་བའི་ཉམས་དང་བཅས། \"ང་ཚོ་རྒྱ་གར་གྱིས་ཟླ་བའི་ཐོག་ལ་མིས་བཟོས་སྲུང་སྐར་ཞིག་བཏང་བ་དེ་ལེགས་འགྲུབ་བྱུང་བ་མ་ཟད། ཟླ་བའི་གོ་ལའི་སྟེང་ཆུ་ཡོད་པའི་གསལ་བསྒྲགས་ཐོག་མ་དེའང་། འཛམ་གླིང་ལ་བསྒྲགས་པ་རེད། ཁྱེད་ཀྱིས་ལྟོས་དང་། ང་ཚོ་གནས་ཚུལ་འདི་ལ་མི་དགའ་ན་གང་ལ་དགའ།\" ཞེས་བརྙན་འཕྲིན་ནང་གི་གསར་འགྱུར་དེ་མིག་སྟོན་བྱས་སོང་།",
      "ཡིན་ནའང་། རྒན་དབང་མོའི་ངོ་གདོང་ན། རྒྱ་གར་བ་དེ་ཚོ་དང་འདྲ་བའི་དགའ་ཚོར་ཞིག་མི་འདུག ངས་ལམ་སང་རྒན་དབང་མོར་བཀའ་འདྲི་ཞུས་པ་ན། རྒན་དབང་མོས་ \"ང་རང་དགའ་སྤྲོ་སྐྱེས་བྱུང་། མིའི་རྣམ་དཔྱོད་ལ་བརྟེན་ནས་གཟའ་སྐར་གཞན་ལ་སྐོར་བསྐྱོད་བྱེད་ཐུབ་ཀྱི་ཡོད་པ་རེད། དེ་ལྟར་བྱེད་མཁན་ཡང་གནས་བདག་རྒྱ་གར་བ་རེད། ཡིན་ནའང་། འཕུར་གྲུ་གཏོང་མཁན་དེ་ང་ཚོ་མ་རེད། ནམ་ཞིག་ང་ཚོས་ཀྱང་དེ་ལྟར་གཟའ་སྐར་གཞན་གྱི་ཐོག་མིས་བཟོས་སྲུང་སྐར་གཏོང་ཐུབ་པའི་དུས་ཤིག་བྱུང་ཚེ། ང་རང་དགའ་ནས་གནམ་ལ་མཆོངས་ས་རེད།\" ཟེར།",
      "ཕྱིར་ཉལ་ཁང་དུ་ལོག་ནས། ངས་རྒན་དབང་མོའི་སྐད་ཆ་དེར་བསམ་བློ་ཞིག་གཏོང་དུས། ང་ཚོར་རང་ས་ལག་མཐིང་ཙམ་མེད་པར་གཞན་གྱི་ལུང་པར་བསྡད་ཡོད་པ་དང་། དེང་རབས་རིག་གནས་ཐད་ནས་རྗེས་ལུས་ཡིན་པ་དེ་ཡང་ཚོར་སོང་། རྒན་དབང་མོའི་གདོང་གི་འཛུམ་མདངས་ངོ་མ་དེ་མཐོང་དགོས་ན། གནའ་དེང་གི་ཤེས་ཡོན་ལ་སློབ་སྦྱོང་བྱས་ཏེ་གྲུབ་འབྲས་གཟེངས་སུ་ཐོན་པ་ཞིག་བྱེད་དགོས་པའང་གཞི་ནས་ཤེས། །",
    ],
    englishText: [
      "Yesterday, my teacher Wangmo and I went for a walk beside the bridge to the right of the school. Resembling a golden-coloured balloon, the setting sun was about to disappear behind the shoulder of the western mountain. The fact that the entire environment breathed a tranquillity akin to that of nomadic grasslands was due to it being a Sunday, a holiday, as well as the traffic being extremely light.",
      "Inside the tea house located to the right of the school there were many Indians, young and old who were engaged in welcome applause and shrill exclamations whilst watching television. It was highly likely that a tremendously satisfying event had occurred.",
      "At that time, Gen Wangmo asked an Indian acquaintance for information. The extremely joyous Indian excitedly replied, \"Not only have we Indians successfully sent a satellite to the moon, but we're also the first to announce to the world the news of the existence of water on the Moon. Just look! If we're not joyful at this news, what can we be joyful about?\" And he showed us the news being broadcast on television.",
      "However, Gen Wangmo's face did not express the same joyfulness as those Indians. When I immediately asked her why, Gen Wangmo said, \"The fact that we are able to travel to other planets in dependence upon human intelligence makes me happy. Moreover, it is our hosts, the Indians who have achieved this. However, the astronauts are not Tibetan. One day, if there comes a time where we are also able to send a satellite to other planets like that, I will probably be jumping for joy.\"",
      "When I returned to my bedroom, I reflected on Gen Wangmo's words. We ourselves do not even possess a piece of land the size of a palm of the hand whilst also having to live on land belonging to others. I also realised that from the point of view of modern scientific development, we were underdeveloped.",
      "If I wanted to see a truly smiling expression on Gen Wangmo's face, I knew I needed to achieve outstanding results through studying the traditional and modern subjects comprehensively.",
    ],
  },
  {
    slug: "foolish-householder",
    tag: "Fable",
    minutes: 7,
    tibetanTitle: "ཁྱིམ་བདག་གླེན་པ།",
    englishTitle: "The Foolish Householder",
    description:
      "A wealthy householder is tricked by two thieves, a donkey and an extraordinary tale of rebirth — and his mistake becomes even clearer at the market.",
    image: "/stories/story-foolish-householder.jpg",
    moral: "A plausible story is no substitute for careful judgment.",
    tibetanText: [
      "ལུང་པ་ཞིག་ལ་ཁྱིམ་བདག་ཕྱུག་པོ་ཞིག་ཡོད། ཉིན་ཞིག་གི་ཞོགས་པར། ཁོང་རྟ་ཞིག་ལ་ཞོན།  བུང་བུ་ཞིག་ཁྲིད་ནས་རང་ཡུལ་དུ་ལོག་ཡོང་བའི་ལམ་བར་དུ།  ཡུལ་དེར་རྐུན་མ་ཧམ་ཆེན་གཉིས་ཡོད་པ་ཁོང་གཉིས་ཀྱིས་མཐོང་སྟེ། བོང་བུ་དེ་བརྐུ་བར་འདོད་ནས། དལ་བ་དབ་བུར་ཁྱིམ་བདག་གི་རྗེས་སུ་འཇབས་ཏེ་ཕྱིན་པ་རེད།",
      "རྐུན་མ་གཅིག་གིས་བོང་བུ་ཕྱིར་ཁྲིད་པ་དང་།  རྐུན་མ་གཞན་དེས་བོང་བུའི་མགོ་ཡི་མཐུར་དེ་རང་གི་མགོ་ལ་གོན་ནས།  ཁྱིམ་བདག་གི་རྗེས་སུ་འབྲངས།  ཁྱིམ་བདག་རང་ཁྱིམ་དུ་སླེབས་ལ་ཉེ་བའི་སྐབས།  ཕྱིར་མིག་ཅིག་བལྟས་ཙ་ན།  རང་གི་བོང་བུ་མཐོང་རྒྱུ་མེད་ཁར། མཐུར་དེ་མི་ཞིག་གི་མགོ་ལ་གྱོན་ནས་རྗེས་སུ་ཡོང་གིན་ཡོད་པ་མཐོང་བས་རེ་ཞིག་ཧད་དེ་ལུས།",
      "རྐུན་མ་ན་རེ།  བདག་པོ་ལགས། ཁྱོད་ཡ་མཚན་དགོས་དོན་མེད། ང་ལྷའི་ཡུལ་དུ་ནོར་འཁྲུལ་ཤོར་ཏེ། ལྷའི་དབང་པོ་བརྒྱ་བྱིན་གྱིས་ང་རང་ལྷ་ཁྲིམས་ལྟར།  མི་ཡུལ་འདིར་བོང་བུའི་སྐྱེ་བ་ལེན་དུ་བཅུག་བྱུང་།  ཡིན་ནའང་ད་ལྟ་ཉེས་པ་དག་ཟིན་པས། མི་ལུས་ཐོབ་པ་ཡིན།  ཞེས་བཤད།",
      "ཁྱིམ་བདག་ན་རེ།  དེ་ལྟར་ཡིན་ན།  ཁྱོད་ཀྱིས་ངེད་ཚང་གི་དོན་དུ་དཀའ་ལས་མང་པོ་ཞིག་མྱངས་སོང་།  འདིར་དངུལ་སྲང་ལྔ་བཅུ་ཐམ་པ་ཡོད་པས།  ཁྱོད་ལ་གླ་ཡོན་དུ་སྟེར།  ད་སོང་ནས་ལུང་པ་སྐྱིད་པོ་ཞིག་ཏུ་འཚོ་བ་རོལ་ཤོག  རྗེས་སུ་བྱ་ངན་འདྲ་བྱས་ནས་ཕྱིར་བོང་བུར་འགྱུར་དུ་མ་འཇུག་ཨང་།  ཞེས་བསླབ་བྱ་བྱས་ཏེ་བཏང་ངོ་།  །",
      "ཉིན་ཤས་རྗེས། ཁྱིམ་བདག་དེས་བོང་བུ་ཞིག་ཉོ་དགོས་བསམས་ཏེ། ཁྲོམ་ལ་ཕྱིན་པ་ན།  རང་གི་བོང་བུ་དེ་ཁྲོམ་རར་འཚོང་བཞིན་པ་མཐོང་བས། སེམས་སྐྱོ་བའི་ངང་།  ཨ་ཙི།  ལས་ངན་པ།  ཡང་ཁྱོད་ཕྱིར་བོང་བུ་ཞིག་ཏུ་གྱུར་འདུག  བྱ་བ་ངན་པ་ཅི་ཞིག་བྱས་པ་ཡིན་ནམ།  དཀོན་མཆོག་གསུམ་པོས་མཁྱེན།  ཞེས་སྨྲས་ཏེ།  དངུལ་སྲང་ལྔ་བཅུ་སྤྲད་དེ་བོང་བུ་ཕྱིར་ཉོས་སོ། །",
    ],
    englishText: [
      "There was once a wealthy householder in a valley. Early one morning, he was heading back to his home while riding a horse and leading a donkey behind. In that place, there were two greedy thieves who saw him. With the aim of stealing the donkey, they stealthily snuck up behind the householder.",
      "One of the thieves led the donkey away while the other took the bridle off the donkey’s head and proceeded to put it on his own head and follow the householder. When the householder had almost reached his home, he glanced behind him. Not only was his donkey nowhere to be seen, he was momentarily dumbstruck to see a man with a bridle on his head following him!",
      "The thief then explained: “Dear Master, there is no point being taken aback! I committed a misdeed in the god realm and the Lord of the Gods, Indra, in accordance with the laws of the gods, banished me to a donkey rebirth in this human realm. However, since that wrongdoing has now been purified, I have attained a human form.”",
      "Then the householder said, “If that is so, you have gone through many hardships for the sake of our family. I have here exactly 50 coins to give you as compensation. Now, go forth and live your life in a happy land! In the future, do not engage in any negative actions causing you to become a donkey again,” he advised him and let him go.",
      "A few days later, the householder went to the market with the idea of purchasing a donkey. Seeing his own donkey on sale there, he was devastated and uttered, “Oh no! What bad karma you have! Have you engaged in evil actions? You have become a donkey again! What evil action did you do? May the Three Jewels show compassion!” He proceeded to give 50 coins to buy the donkey back!",
    ],
  },
  {
    slug: "porky-business",
    tag: "Fable",
    minutes: 7,
    tibetanTitle: "ཕག་ཤ་འཚོང་བ།",
    englishTitle: "Porky Business",
    description:
      "Nichö Zangpo follows the King of Naydong's instructions with great care — and the proud king learns that choosing the meat over the broth may not bring the feast he expects.",
    image: "/stories/story-porky-business.jpg",
    moral: "Good company brings tea and celebration; bad company brings punishment.",
    tibetanText: [
      "ཉིན་ཞིག་ལ།  ཉི་ཆོས་བཟང་པོས་སྣེ་གདོང་རྒྱལ་པོའི་ཕག་པ་རྒྱགས་ཤོས་དེ་ལྐོག་ཏུ་བསད་རྗེས།  རྒྱལ་པོའི་དྲུང་དུ་སོང་ནས།  “རྒྱལ་པོ་ལགས།  ཁྱེད་ཚང་གི་ཕག་པ་རྒྱགས་ཤོས་དེར་ནད་ཕོག་སྟེ་ཤི་འདུག  ད་རོ་གང་དུ་གཡུག་དགོས་”ཞེས་ཞུས་པར།  རྒྱལ་པོས་ “སྤུ་གཙང་མ་བཞར་ནས་ཤ་ཁྲོམ་ལ་འཚོང་དུ་སོང་། རིན་པ་ཆད་ལུས་མེད་པར་རྩིས་འབུལ་ཞུ་དགོས།”ཞེས་བཤད།  དེ་ནས་ཉི་ཆོས་བཟང་པོས་རྒྱལ་པོའི་བཀའ་བཞིན་ཕག་ཤ་ཁུར་ནས་ཁྲོམ་ལ་སོང་སྟེ།   “ཕག་ནད་ཕོག་པའི་ཕག་ཤ་ཉོ་མཁན་ཨེ་ཡོད།” ཞེས་འབོད་བཞིན་ཉིན་གང་ལ་བསྡད་ཀྱང་།  ཤ་སྟི་ག་གཅིག་ཀྱང་བཙོང་མ་ཐུབ་པ་རེད།",
      "དེ་ནས་ཉི་ཆོས་བཟང་པོས་ཕག་ཤ་ཁུར་ཡོང་ནས་ཉོ་མཁན་མེད་ལུགས་རྒྱལ་པོར་ཞིབ་ཕྲ་ཞུས་པས།  རྒྱལ་པོས་ “ད་ཤ་བཙོས་ཏེ་ཟོས་ན་འགྲིག” ཅེས་ཟེར་བར།  ཉི་ཆོས་བཟང་པོས།  “རྒྱལ་པོ་ལགས།  ཁྱེད་ཀྱིས་ཤ་བཞེས་སམ།  ཡང་ན་ཁུ་བ་བཞེས་”ཞེས་ཞུས་པ་དང་།  རྒྱལ་པོས་“ང་ནི་རྒྱལ་པོ་ཡིན་པས་ཤ་བཟའ་བ་ཡིན།  ཁྱོད་ཚོ་འཁོར་གཡོག་རྣམས་ཀྱིས་ཤ་ཁུ་འཐུང་བ་ལས་འོས་མེད་པས།  ད་དུང་འདྲི་དགོས་དོན་ཅི་ཡོད་” ཅེས་གཤེ་གཤེ་བཏང་།",
      "དེ་ནས་ཉི་ཆོས་བཟང་པོས་ཤ་དང་རུས་པ་ཞིབ་མོར་གཏུབས་ཏེ་ཡུན་རིང་བཙོས་པས།  ཤ་ལྡུར་ཞིང་ནུར་ནས་ཀོ་བ་དང་རུས་པ་ཙམ་ལས་ལེན་རྒྱུ་མེད་པར་གྱུར།  ཉི་ཆོས་བཟང་པོ་དང་གཡོག་པོ་རྣམས་ཀྱིས་རོ་བཅུད་ལྡན་པའི་ཤ་ཁུ་འཐུང་བ་དང་།  རྒྱལ་པོར་ཕག་ཀོ་དང་རུས་པ་ཕུལ་ནས།  “རྒྱལ་པོ་ལགས།  ཕག་ཀོ་དང་རུས་པ་ཙམ་མ་གཏོགས་ཤ་ཚང་མ་ནུར་ནས་ཤ་ཁུའི་ནང་དུ་བཞུར་འདུག བཙོས་མ་འདི་བཞེས་རོགས་གནང་།”ཞེས་ཞུས་པས།  རྒྱལ་པོས་“འོ་ན་ཤ་ཁུ་ཁྱེར་ཤོག” ཅེས་ཟེར་བར།  ཉི་ཆོས་བཟང་པོས་ “ཤ་ཁུ་ང་ཚོས་རྒྱལ་པོའི་བཀའ་བཞིན་བཏུང་ནས་ཚར་སོང་། ” ཞེས་ཞུས་པས།  རྒྱལ་པོ་ཅི་བྱ་མེད་པར་གྱུར་ནས་ཕག་ཀོ་བཙོས་མ་དེ་མི་ཟ་ཀ་མེད་བྱུང་།",
      "ཐེངས་རྗེས་མར།  ཕག་ཤ་ཟ་སྐབས།  རྒྱལ་པོས་ཐོག་མ་ནས་ཉི་ཆོས་བཟང་པོར་“དེ་རེས་ངས་ཤ་ཁུ་འཐུང་ཆོག   ཁྱེད་ཚོས་ཤ་ཟོ་ཞིག” ཅེས་བཤད།  དེ་ནས་ཉི་ཆོས་བཟང་པོས་ཤ་ཚོས་མ་ཐག་ཏུ་ཡར་བཏོན་ནས་ཚང་མར་བགོས་ཏེ་ཟོས་པ་དང་།   རྒྱལ་པོར་ཤའི་བྲོ་བ་ཙམ་ཡང་མེད་པའི་ཤ་ཁུ་དེ་ཕུལ་བ་རེད།",
      "གཏམ་དཔེ།",
      "བཟང་པའི་ཞོར་ལ་ཇ་ཆང་དང་།",
      "ངན་པའི་ཞོར་ལ་རྒྱུག་རྡུང་། །",
    ],
    englishText: [
      "Once day, after secretly killing the fattest pig belonging to King of Naydong, Nichö Zangpo came before the king and asked, “Your Majesty, the fattest of all your pigs was struck down with an illness and has died. Now, where should I throw the corpse?” The king answered, “After shaving the hair cleanly, go and sell the meat at the market. You should present the proceeds without taking a cut.” Then, in accordance with the instructions of the king, Nichö Zangpo took the load of pork to the market. “Any buyers for pork from a pig struck down by illness?” Although he spent all day shouting, he was unable to sell even one tiny piece of meat.",
      "Then, Nichö Zangpo brought the pork back and explained in detail to the king how there were no buyers and so the King said, “Now it is ok If you cook the meat and eat it.” Nichö Zangpo asked, “Your Majesty, will you partake of the meat or the broth?” The King replied, “I am the King, so of course I will eat the meat. Since you are all servants, unworthy other than to drink the meat broth, why do you even need to ask?” thus he reprimanded him.",
      "Then, Nichö Zangpo chopped the meat and bones up into tiny pieces and, since he cooked it for a very long time, having fallen away from the bones, the meat became soft and mushy, and nothing but the bones and hide could be retrieved. Nichö Zangpo and the servants drank the flavoursome and nutritious meat broth and offered the pig’s hide and bones to the king, “Your Majesty, except for the pig’s hide and bones, all the meat has liquified and melted into meat broth. Please partake of this cooked hide,” he said.",
      "The King replied, “Well then, bring me the meat broth!” Nichö Zangpo replied, “We have already drunk the meat broth according to the King’s instructions.” The King had no option but to eat that pig’s cooked hide.",
      "The next time they were eating pork, the King first said to Nichö Zangpo, “This time, I’ll drink the meat broth! You all can eat the meat.” Then, Nichö Zangpo took the boiled meat out as soon as it was cooked, divided it up for everybody and it was eaten. The meat broth, which was devoid of any meaty flavour, was offered to the King.",
      "Proverb:",
      "From time spent with the excellent come tea and alcohol;",
      "From time spent with the evil comes corporal punishment!",
    ],
  },
  {
    slug: "cat-master",
    tag: "Fable",
    minutes: 10,
    tibetanTitle: "སློབ་དཔོན་བྱི་ལ།",
    englishTitle: "The Cat Master",
    description:
      "An ageing cat pretends to teach the Dharma to a gathering of mice. When their numbers dwindle, the clever mouse Raphen devises a plan to reveal the truth.",
    image: "/stories/story-cat-master.jpg",
    moral: "Judge by actions, not reassuring words; evidence can expose deception.",
    tibetanText: [
      "སློབ་དཔོན་བྱི་ལ་ཇེ་རྒྱགས་དང་། །",
      "བྱི་བའི་འཁོར་ཚོགས་ཇེ་ཉུང་རེད།  །",
      "ཟས་སུ་ལོ་འབྲས་གསོལ་བ་ལ།  །",
      "རིལ་མ་སྤུ་ཅན་ག་ནས་བྱུང་།  །",
      "བྱི་ལ་ཟོག་པོ་དེས་འང་གུ་རྣམས་མགོ་བསྐོར་ནས་བཟས་པའི་རྗེས།  འང་གུ་རྣམས་ཁོའི་ཕྱོགས་ཉེ་སར་མ་སོང་བས་འང་གུ་གཅིག་ཀྱང་འཛིན་མ་ཐུབ།  ཁོས་དགེ་སློང་གི་ཅ་དངོས་རེ་རེ་བཞིན་བརྐུས་ནས་དེ་ཁྲོམ་དུ་བཙོངས་ནས་འཚོ་བ་བསྐྱལ། ཉིན་ཞིག   ཁོས་དགེ་སློང་གི་ཕྲེང་བ་རྐུ་སྐབས།   དགེ་སློང་གིས་མཐོང་།   དགེ་སློང་གིས་བྱི་ལའི་རྗེས་སུ་ལག་སྙོབ་ཅིག་བྱས་པས།   མཇུག་མ་ལག་ཏུ་ཐེབས་ནས་ཤུགས་ཀྱིས་འཐེན་པ་ན།   མཇུག་མ་ཆད་དེ་བྱི་ལ་ཤོར་བ་རེད།",
      "བྱི་ལ་ན་སོ་རྒན་པའི་ཁར་མཇུག་མ་ཡང་ཆད་ནས་རྩལ་ཆུང་དུ་སོང་བས།   བྱི་བ་ཟིན་མ་ཐུབ་པར་གྲོད་ཁོག་ལྟོགས་ནས་གཟུགས་པོ་སྐམ་ཞིང་ཉམ་ཐག་པར་གྱུར།  བྱི་ལས་དགེ་སློང་གི་ཕྲེང་བ་སྐེ་ལ་གྱོན་ནས་བྱི་བ་རྣམས་ལ་འདི་ལྟར་བཤད།   “ཁྱེད་རྣམས་ང་ལ་སྐྲག་མི་དགོས།   ངས་དེ་སྔོན་བྱ་སྤྱོད་མི་ལེགས་པ་གང་མང་བྱས་པ་ཡིན་ཡང་།   ད་ནི་དགེ་སློང་གི་དྲུང་ནས་དགེ་བསྙེན་གྱི་སྡོམ་པ་ཞུས་ཏེ་བསླབ་བའི་གཞི་ལྔ་བསྲུངས་པས་མ་ཚད།   དམར་ཟས་ཀྱང་སྤངས་ཚར།  ད་ཁྱེད་རྣམས་ལ་ངས་ཆོས་བཤད་ཆོག”   ཅེས་སྐད་ངག་འཇམ་པོའི་ངང་ཆོས་བཤད་ཁུལ་བྱས།",
      "བྱི་བ་ཚོས་སྐད་ཆ་དེ་བདེན་པར་བསམས་ཏེ།   ཉིན་ལྟར་དགོང་དྲོའི་དུས་ཆོས་ཞུ་བར་བཅར་བ་རེད།   ཆོས་བཤད་ཟིན་ནས་བྱི་བ་རྣམས་ནང་ལ་ལོག་འགྲོ་སྐབས།   ཕྱི་མ་གང་ཡིན་པ་དེ་བཟུང་ནས་བཟས།   དེ་ལྟར་བྱས་པས་རིམ་གྱིས་བྱི་ལ་རྒྱགས་པ་ཆགས་པ་དང་།   བྱི་བའི་གྲངས་ཀ་ཉུང་ནས་ཉུང་དུ་སོང་བ་ན།   བྱི་བ་རྣམས་བློ་མ་བདེ་བར་གྲོས་བསྡུར་བྱས་པར།   བྱི་བའི་མགོ་དཔོན་ར་འཕན་བྱ་བ་གཅིག་ཡོད་པ་དེས་བྱི་ལའི་བྲུན་ལ་བརྟགས་པར།    བྱི་བའི་སྤུ་དང་རུས་པ་ཡོད་པར་མཐོང་བས།    བྱི་ལས་རྫུན་བཤད་པར་ཤེས་ཀྱང་མ་ཤེས་ཁུལ་བྱས་ནས།    “ཀྱེ།  སློབ་དཔོན་རིན་པོ་ཆེ།   ཁྱེད་ཀྱིས་ཟས་སུ་ཅི་གསོལ་བ་ལགས་”ཞུས་པས།   “བདག་གིས་ལོ་མ་དང་འབྲས་བུ་ཅུང་ཟད་ལས་བཟའ་ཡི་མེད། ” ཅེས་བཤད།",
      "དེ་ནས་ར་འཕན་གྱིས་བྱི་བ་རྣམས་ལ་ལོ་རྒྱུས་རྣམས་བཤད་པར།   ཐམས་ཅད་ཧ་ལས་ཤིང་ཧོན་འཐོར་ནས།   ད་ནི་ཅི་ཞིག་བྱ་དགོས་སམ་ཟེར་བར།  ར་འཕན་ན་རེད།  ང་ལ་ཐབས་ཤིག་ཡོད་ཟེར་ནས་ཁོང་ཚོར་བསླབས།   ཕྱི་ཉིན་ཆོས་ཞུ་སྐབས།   བྱི་བ་རྣམས་ཀྱིས་སློབ་དཔོན་བྱི་ལར་ལེགས་སྐྱེས་ཀྱི་ཚུལ་དུ་དྲིལ་ཆུང་ཞིག་ཕུལ་ཏེ་སྐེ་ལ་བཏགས་པ་རེད།   དེར་གསུང་ཆོས་ཟིན་ནས་ནང་དུ་ལོག་སྐབས་དྲིལ་སྒྲ་དྲག་ཏུ་གྲགས་པ་ཐོས་པས།   ཚང་མས་དུས་གཅིག་ཏུ་ཕྱིར་བལྟ་བྱས་པར།   །བྱི་ལས་བྱི་བ་གཅིག་བཟུང་ནས་གསོད་པར་མཐོང་།   དུས་དེ་ནས་བཟུང་།   བྱི་ལས་ག་དུས་ཡིན་ཡང་རང་གི་བྲུན་ས་ལ་སྦས་པ་ཡིན་ནོ།  །",
    ],
    englishText: [
      "” As the Cat Master became fatter and fatter,",
      "His retinue of mice became smaller and smaller:",
      "If it’s grain that he’s eating,",
      "Where did the furry cat faeces come from? “",
      "After having fooled some pigeons, the deceitful cat ate them. Since pigeons no longer ventured near him,  he was unable to get hold of even one of them.",
      "He made a living by stealing all the possessions of a Gelong one by one, and selling them at the market. One day, while he was stealing the Gelong’s mala, the monk saw him. Due to the Gelong reaching with one hand after the cat and strongly pulling his tail, the cat’s tail broke off into his hand and the cat escaped.",
      "In addition to being an aged cat, he had also lost his tail and so his dexterity diminished. He consequently became helpless and emaciated due to hunger from not being able to catch any mice.",
      "While adorned with the Gelong’s mala around his neck, the cat addressed some mice in the following way, “All of you!  Don’t be afraid of me.  Although in the past I performed quite a lot of wrong deeds, now, however while in the presence of the Gelong, I received Upasaka vows. Not only am I keeping the five basic trainings, in addition, I have also abandoned eating red foods (meat). Now, I can teach you all the Dharma.” Thus, he pretended to give a Dharma talk with a soft melodious voice.",
      "The mice believed what the cat said and every evening they gathered to receive his Dharma teachings. Once the teaching was finished, while the mice were returning home, the cat caught whichever was the last one to leave and ate it.",
      "Due to this situation, as the cat gradually became fatter and fatter the number of mice became fewer and fewer. Uncomfortable with this, the mice had a meeting during which the chief mouse, by the name of Raphen, examined the cat’s excrement and saw that there was mouse bone and fur, hence he knew that the cat was telling lies. However, he pretended not to know and addressed the cat, “Dear Precious Teacher, what kind of food do you eat?” “I don’t eat anything but a little grain and leaves”, the cat replied.",
      "Then, Raphen related the sequence of events to the mice and everyone was very shocked and surprised. “So, what do we need to do now?” the mice said.  Raphen replied, “I have a plan”, and he told them about it.  The following day, during the Dharma teaching, the mice offered a small bell by way of a gift to the Cat Master and it was fastened around his neck. While returning home after the Dharma teaching was over, everyone looked back at the same time since the ringing bell resounded loudly for all to hear. The catching and killing of one mouse by the cat was manifest for all to see. Since that time, cats always bury their excrement under the earth.",
    ],
  },
  {
    slug: "nomad-jargon",
    tag: "Cultural Poem",
    minutes: 6,
    tibetanTitle: "འབྲོག་པའི་ཐ་སྙད།",
    englishTitle: "Nomad Jargon",
    description:
      "A verse tour of Tibetan pastoral life: seasonal pastures, affectionate names for livestock, tools of the trade, and nourishing foods.",
    image: "/stories/story-nomad-jargon.jpg",
    moral:
      "Pastoral language reflects the close connection between people, animals, and the land.",
    tibetanText: [
      "ཕྱུགས་ལས།\nརྩྭ་ཆུ་དྲོད་གྲང་ལ་བརྟེན་ནས། །\nདཔྱིད་ས་དབྱར་ས་སྟོན་ས་དང་། །\nདགུན་ས་སོགས་ལ་རུ་སྤོ་དང་། །\nམཚེས་ལྷས་སོགས་ལ་ཕྱུགས་རྣམས་བསྐྱིལ། །",
      "ཕྱུགས་རིགས།\nའདོ་བ་རྟ་ལ་རྔ་རྔོག་དང་། །\nརྟ་སྤུ་ཚོན་མདོན་འདྲ་མིན་ཡོད། །\nནག་ཆུང་ནོར་ལ་ཁུལ་རྩི་དང་། །\nརྔ་མ་ཟེ་བ་བཞི་རུ་དབྱེ། །\nགཡང་དཀར་ལུག་ལ་བལ་དང་གྲ །\nཚེ་ཚེ་ར་ལ་ཁུལ་རྩིད་ཡོད།  །",
      "ཡོ་ཆས།\nཀ་ར་ཆོན་ཐག་རེ་ལྡེ་སྦྲ །  །\nསྒྲོ་བ་སྒྱེ་མོ་རྐྱལ་པ་སྒྱེའུ།  །\nསྒ་སྲབ་མཐུར་རྨེད་ཡོབ་ཆེན་དང་། །\nསྣ་གཅུ་སྣ་ཐིག་ཕུར་བ་རྡང་།  །\nའུར་རྡོ་འོ་ཟོ་ཞགས་པ་ཡོད།  །",
      "ཟས་རིགས།\nམར་ཆུར་རྩམ་པ་མོག་མོག་ཞོ།  །\nཆུར་ཐུད་གྲོ་མ་ཤ་ཚལ་ཞིམ།  །",
    ],
    englishText: [
      "Pastoral Work  \n Depending upon the grass, water,and the temperature,\n[Pastoral work] involves changing the location of the tents,\nFrom Spring to Summer to Autumn to Winter pastures,\nKeeping the cattle in neatly fenced enclosures.",
      "Types of Cattle\n Horses have manes, tails and coats of various colours.\nCattle possess four types of hair: long coarse hair, short soft hair,\n   Tail and mane.\nThe snow-white sheep produce hair and wool,\nAnd domestic goats have long coarse hair and short soft hair.",
      "Tools of the Trade\n These are: poles, guy ropes, black yak-hair tent,\nDowa, gyemo, kyelpa, gye’u;  (Large and medium-sized leather bags and small bags)\nSaddle, bridle and bit, harness, seat and stirrups,\nNose ring and rope, stake and tether;\nSling-shot, milking bucket and lasso.",
      "Types of Produce\nDelicious butter, cheese, roasted barley flour, dumplings and yoghurt,\nSweet cheese, wild sweet potatoes, meat and vegetables.",
    ],
  },
];

export function getStory(slug: string): Story | undefined {
  return STORIES.find((s) => s.slug === slug);
}
