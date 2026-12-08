// Authored Cultural Lists content supplied in the LopLao mockup.
// Keep every list, Tibetan string and study item verbatim; progress lives separately.

export const CULTURAL_CATEGORIES = [
  "Core Philosophy",
  "Symbols & Art",
  "Time & Cosmos",
  "Lineage & Figures",
  "Everyday Culture",
] as const;

export type CulturalCategory = (typeof CULTURAL_CATEGORIES)[number];

export interface CulturalItem {
  english: string;
  tibetan: string;
  phonetic: string;
  meaning: string;
}

export interface CulturalList {
  id: string;
  title: string;
  tibetan: string;
  phonetic: string;
  category: CulturalCategory;
  count: number;
  desc: string;
  related: string[];
  items: CulturalItem[];
}

export const CULTURAL_LISTS: CulturalList[] = [
  {
    "id": "three-jewels",
    "title": "Three Jewels",
    "tibetan": "དཀོན་མཆོག་གསུམ།",
    "phonetic": "Könchok Sum",
    "category": "Core Philosophy",
    "count": 3,
    "desc": "The three foundational objects of refuge in Buddhism: the awakened teacher, the teachings, and the Sangha.",
    "related": [
      "four-noble-truths",
      "three-higher-trainings",
      "four-major-schools"
    ],
    "items": [
      {
        "english": "Buddha",
        "tibetan": "སངས་རྒྱས།",
        "phonetic": "Sangyé",
        "meaning": "The awakened teacher who represents the full potential for enlightenment."
      },
      {
        "english": "Dharma",
        "tibetan": "ཆོས།",
        "phonetic": "Chö",
        "meaning": "The teachings and practical path that lead to freedom from suffering."
      },
      {
        "english": "Sangha",
        "tibetan": "དགེ་འདུན།",
        "phonetic": "Gendün",
        "meaning": "The spiritual community that preserves, practices, and shares the teachings."
      }
    ]
  },
  {
    "id": "four-noble-truths",
    "title": "Four Noble Truths",
    "tibetan": "འཕགས་པའི་བདེན་པ་བཞི།",
    "phonetic": "Pakpé Denpa Zhi",
    "category": "Core Philosophy",
    "count": 4,
    "desc": "The Buddha’s first teaching: diagnosing dissatisfaction, its origin, its cessation, and the path forward.",
    "related": [
      "noble-eightfold-path",
      "three-jewels",
      "twelve-links"
    ],
    "items": [
      {
        "english": "Truth of Suffering",
        "tibetan": "སྡུག་བསྔལ་བདེན་པ།",
        "phonetic": "Dukngal gyi Denpa",
        "meaning": "Cyclic existence inherently involves dissatisfaction, stress, and impermanence."
      },
      {
        "english": "Truth of Origin",
        "tibetan": "ཀུན་འབྱུང་བདེན་པ།",
        "phonetic": "Künjung gi Denpa",
        "meaning": "Suffering arises from craving, attachment, and fundamental ignorance."
      },
      {
        "english": "Truth of Cessation",
        "tibetan": "འགོག་པའི་བདེན་པ།",
        "phonetic": "Gokpé Denpa",
        "meaning": "Complete freedom from suffering (nirvana) is genuinely attainable."
      },
      {
        "english": "Truth of the Path",
        "tibetan": "ལམ་གྱི་བདེན་པ།",
        "phonetic": "Lam gyi Denpa",
        "meaning": "A clear path of ethics, meditation, and wisdom leads to lasting peace."
      }
    ]
  },
  {
    "id": "six-perfections",
    "title": "Six Perfections",
    "tibetan": "ཕ་རོལ་ཏུ་ཕྱིན་པ་དྲུག",
    "phonetic": "Parol tu Chinpa Druk",
    "category": "Core Philosophy",
    "count": 6,
    "desc": "The six transcendent virtues (Paramitas) practiced by a Bodhisattva to cultivate compassion and wisdom.",
    "related": [
      "four-immeasurables",
      "three-higher-trainings",
      "eight-great-bodhisattvas"
    ],
    "items": [
      {
        "english": "Generosity",
        "tibetan": "སྦྱིན་པ།",
        "phonetic": "Jinpa",
        "meaning": "Giving material help, fearlessness, and wisdom without expectation of return."
      },
      {
        "english": "Ethical Discipline",
        "tibetan": "ཚུལ་ཁྲིམས།",
        "phonetic": "Tsültrim",
        "meaning": "Refraining from harm and actively cultivating wholesome conduct."
      },
      {
        "english": "Patience",
        "tibetan": "བཟོད་པ།",
        "phonetic": "Zöpa",
        "meaning": "Remaining steady and non-reactive in the face of hardship or provocation."
      },
      {
        "english": "Joyful Diligence",
        "tibetan": "བརྩོན་འགྲུས།",
        "phonetic": "Tsöndrü",
        "meaning": "Taking sustained enthusiasm in meaningful and virtuous action."
      },
      {
        "english": "Concentration",
        "tibetan": "བསམ་གཏན།",
        "phonetic": "Samten",
        "meaning": "Cultivating a calm, focused, and pliable mind."
      },
      {
        "english": "Wisdom",
        "tibetan": "ཤེས་རབ།",
        "phonetic": "Sherab",
        "meaning": "Directly understanding the interdependent, empty nature of reality."
      }
    ]
  },
  {
    "id": "three-poisons",
    "title": "Three Poisons",
    "tibetan": "དུག་གསུམ།",
    "phonetic": "Duk Sum",
    "category": "Core Philosophy",
    "count": 3,
    "desc": "The three root mental afflictions at the center of the Wheel of Life that drive cyclic existence.",
    "related": [
      "six-realms",
      "twelve-links",
      "five-buddha-families"
    ],
    "items": [
      {
        "english": "Ignorance",
        "tibetan": "གཏི་མུག",
        "phonetic": "Timuk",
        "meaning": "Misunderstanding the true nature of reality and interdependence (symbolized by a pig)."
      },
      {
        "english": "Attachment",
        "tibetan": "འདོད་ཆགས།",
        "phonetic": "Döchak",
        "meaning": "Clinging to pleasant experiences, possessions, or identities (symbolized by a rooster)."
      },
      {
        "english": "Aversion",
        "tibetan": "ཞེ་སྡང་།",
        "phonetic": "Zhedang",
        "meaning": "Pushing away unpleasantness through anger or hostility (symbolized by a snake)."
      }
    ]
  },
  {
    "id": "four-immeasurables",
    "title": "Four Immeasurables",
    "tibetan": "ཚད་མེད་བཞི།",
    "phonetic": "Tsémé Zhi",
    "category": "Core Philosophy",
    "count": 4,
    "desc": "The four boundless heart qualities cultivated in daily contemplation to open the mind to all beings.",
    "related": [
      "six-perfections",
      "seven-limb-prayer",
      "three-protectors"
    ],
    "items": [
      {
        "english": "Loving-Kindness",
        "tibetan": "བྱམས་པ།",
        "phonetic": "Jampa",
        "meaning": "The wish for all beings to have happiness and the causes of happiness."
      },
      {
        "english": "Compassion",
        "tibetan": "སྙིང་རྗེ།",
        "phonetic": "Nyingjé",
        "meaning": "The wish for all beings to be free from suffering and its causes."
      },
      {
        "english": "Sympathetic Joy",
        "tibetan": "དགའ་བ།",
        "phonetic": "Gawa",
        "meaning": "Rejoicing genuinely in the good fortune and virtue of others."
      },
      {
        "english": "Equanimity",
        "tibetan": "བཏང་སྙོམས།",
        "phonetic": "Tangnyom",
        "meaning": "Relating to all beings with an open, balanced heart free of bias."
      }
    ]
  },
  {
    "id": "eight-worldly-concerns",
    "title": "Eight Worldly Concerns",
    "tibetan": "འཇིག་རྟེན་ཆོས་བརྒྱད།",
    "phonetic": "Jikten Chö Gyé",
    "category": "Core Philosophy",
    "count": 8,
    "desc": "Four pairs of hope and fear that keep ordinary minds trapped in emotional ups and downs.",
    "related": [
      "four-thoughts",
      "three-poisons",
      "four-noble-truths"
    ],
    "items": [
      {
        "english": "Gain",
        "tibetan": "རྙེད་པ།",
        "phonetic": "Nyepa",
        "meaning": "Craving material acquisition, wealth, or advantage."
      },
      {
        "english": "Loss",
        "tibetan": "མ་རྙེད་པ།",
        "phonetic": "Manyepa",
        "meaning": "Fear or distress over losing possessions or missing out."
      },
      {
        "english": "Pleasure",
        "tibetan": "བདེ་བ།",
        "phonetic": "Dewa",
        "meaning": "Chasing sensory comfort and pleasant feelings."
      },
      {
        "english": "Pain",
        "tibetan": "མི་བདེ་བ།",
        "phonetic": "Midewa",
        "meaning": "Resisting physical or emotional discomfort."
      },
      {
        "english": "Praise",
        "tibetan": "བསྟོད་པ།",
        "phonetic": "Töpa",
        "meaning": "Feeling inflated by compliments and approval."
      },
      {
        "english": "Blame",
        "tibetan": "སྨད་པ།",
        "phonetic": "Mepa",
        "meaning": "Feeling crushed or defensive when criticized."
      },
      {
        "english": "Fame",
        "tibetan": "སྙན་པ།",
        "phonetic": "Nyenpa",
        "meaning": "Seeking reputation, status, and recognition."
      },
      {
        "english": "Disrepute",
        "tibetan": "མི་སྙན་པ།",
        "phonetic": "Minyenpa",
        "meaning": "Fearing obscurity, scandal, or a damaged image."
      }
    ]
  },
  {
    "id": "two-truths",
    "title": "Two Truths",
    "tibetan": "བདེན་པ་གཉིས།",
    "phonetic": "Denpa Nyi",
    "category": "Core Philosophy",
    "count": 2,
    "desc": "The cornerstone of Buddhist epistemology distinguishing how things appear from how they ultimately exist.",
    "related": [
      "five-aggregates",
      "four-noble-truths",
      "six-ornaments"
    ],
    "items": [
      {
        "english": "Relative Truth",
        "tibetan": "ཀུན་རྫོབ་བདེན་པ།",
        "phonetic": "Kündzob Denpa",
        "meaning": "Conventional reality of cause and effect, appearances, and everyday experience."
      },
      {
        "english": "Ultimate Truth",
        "tibetan": "དོན་དམ་བདེན་པ།",
        "phonetic": "Döndam Denpa",
        "meaning": "Emptiness—the lack of independent, unchanging inherent existence in all phenomena."
      }
    ]
  },
  {
    "id": "three-doors",
    "title": "Three Doors of Action",
    "tibetan": "སྒོ་གསུམ།",
    "phonetic": "Go Sum",
    "category": "Core Philosophy",
    "count": 3,
    "desc": "The three channels through which all karma—virtuous or non-virtuous—is created.",
    "related": [
      "ten-non-virtues",
      "three-higher-trainings",
      "seven-limb-prayer"
    ],
    "items": [
      {
        "english": "Body",
        "tibetan": "ལུས།",
        "phonetic": "Lü",
        "meaning": "Physical actions, posture, and tangible conduct toward oneself and others."
      },
      {
        "english": "Speech",
        "tibetan": "ངག",
        "phonetic": "Ngak",
        "meaning": "Verbal communication, tone, truthfulness, and mantra recitation."
      },
      {
        "english": "Mind",
        "tibetan": "ཡིད།",
        "phonetic": "Yi",
        "meaning": "Intentions, thoughts, attitudes, and emotional habits that steer body and speech."
      }
    ]
  },
  {
    "id": "three-higher-trainings",
    "title": "Three Higher Trainings",
    "tibetan": "བསླབ་པ་གསུམ།",
    "phonetic": "Labpa Sum",
    "category": "Core Philosophy",
    "count": 3,
    "desc": "The classic three-part curriculum of Buddhist practice that condenses the entire Noble Eightfold Path.",
    "related": [
      "noble-eightfold-path",
      "six-perfections",
      "three-jewels"
    ],
    "items": [
      {
        "english": "Higher Ethics",
        "tibetan": "ཚུལ་ཁྲིམས་ཀྱི་བསླབ་པ།",
        "phonetic": "Tsültrim kyi Labpa",
        "meaning": "Guarding body and speech to create a calm, regret-free foundation for the mind."
      },
      {
        "english": "Higher Concentration",
        "tibetan": "ཏིང་ངེ་འཛིན་གྱི་བསླབ་པ།",
        "phonetic": "Tingngedzin kyi Labpa",
        "meaning": "Training the mind in single-pointed stillness and clarity (Shamatha)."
      },
      {
        "english": "Higher Wisdom",
        "tibetan": "ཤེས་རབ་ཀྱི་བསླབ་པ།",
        "phonetic": "Sherab kyi Labpa",
        "meaning": "Cultivating direct insight into impermanence and emptiness (Vipashyana)."
      }
    ]
  },
  {
    "id": "four-thoughts",
    "title": "Four Thoughts Turning the Mind",
    "tibetan": "བློ་ལྡོག་རྣམ་བཞི།",
    "phonetic": "Lo Dok Nam Zhi",
    "category": "Core Philosophy",
    "count": 4,
    "desc": "Four foundational contemplations used across all Tibetan lineages to inspire genuine spiritual urgency.",
    "related": [
      "eight-worldly-concerns",
      "six-realms",
      "four-noble-truths"
    ],
    "items": [
      {
        "english": "Precious Human Rebirth",
        "tibetan": "དལ་འབྱོར་རྙེད་དཀའ།",
        "phonetic": "Daljor Nyéka",
        "meaning": "Appreciating the rare freedom and opportunity of human life to learn and grow."
      },
      {
        "english": "Impermanence & Death",
        "tibetan": "འཆི་བ་མི་རྟག་པ།",
        "phonetic": "Chiwa Mitakpa",
        "meaning": "Recognizing that all compounded things change and the time of death is uncertain."
      },
      {
        "english": "Law of Karma",
        "tibetan": "ལས་རྒྱུ་འབྲས།",
        "phonetic": "Lé Gyudré",
        "meaning": "Understanding that intentional actions inevitably bring corresponding results."
      },
      {
        "english": "Faults of Samsara",
        "tibetan": "འཁོར་བའི་ཉེས་དམིགས།",
        "phonetic": "Khorwé Nyemik",
        "meaning": "Seeing that cyclic existence cannot provide lasting, unconditioned happiness."
      }
    ]
  },
  {
    "id": "five-aggregates",
    "title": "Five Aggregates (Skandhas)",
    "tibetan": "ཕུང་པོ་ལྔ།",
    "phonetic": "Pungpo Nga",
    "category": "Core Philosophy",
    "count": 5,
    "desc": "The five dynamic physical and mental components that together make up our experience of a person.",
    "related": [
      "two-truths",
      "five-elements",
      "twelve-links"
    ],
    "items": [
      {
        "english": "Form",
        "tibetan": "གཟུགས་ཀྱི་ཕུང་པོ།",
        "phonetic": "Zuk kyi Pungpo",
        "meaning": "The physical body, sense organs, and external material world."
      },
      {
        "english": "Feeling",
        "tibetan": "ཚོར་བའི་ཕུང་པོ།",
        "phonetic": "Tsorwé Pungpo",
        "meaning": "Immediate tone of experience: pleasant, unpleasant, or neutral."
      },
      {
        "english": "Perception",
        "tibetan": "འདུ་ཤེས་ཀྱི་ཕུང་པོ།",
        "phonetic": "Dushé kyi Pungpo",
        "meaning": "Recognizing, distinguishing, and labeling objects and sensory impressions."
      },
      {
        "english": "Mental Formations",
        "tibetan": "འདུ་བྱེད་ཀྱི་ཕུང་པོ།",
        "phonetic": "Dujé kyi Pungpo",
        "meaning": "Volition, habits, emotions, and active mental factors that shape karma."
      },
      {
        "english": "Consciousness",
        "tibetan": "རྣམ་ཤེས་ཀྱི་ཕུང་པོ།",
        "phonetic": "Namshé kyi Pungpo",
        "meaning": "The basic knowing awareness across the five senses and the mind."
      }
    ]
  },
  {
    "id": "seven-limb-prayer",
    "title": "Seven-Limb Prayer",
    "tibetan": "ཡན་ལག་བདུན་པ།",
    "phonetic": "Yenlak Dünpa",
    "category": "Core Philosophy",
    "count": 7,
    "desc": "A classic seven-step contemplative sequence recited before meditation to gather merit and purify the mind.",
    "related": [
      "eight-traditional-offerings",
      "four-immeasurables",
      "three-jewels"
    ],
    "items": [
      {
        "english": "Prostration",
        "tibetan": "ཕྱག་འཚལ་བ།",
        "phonetic": "Chaktsalwa",
        "meaning": "Expressing humility and respect, overcoming pride."
      },
      {
        "english": "Offering",
        "tibetan": "མཆོད་པ་འབུལ་བ།",
        "phonetic": "Chöpa Bulwa",
        "meaning": "Cultivating generosity and releasing stinginess."
      },
      {
        "english": "Confession",
        "tibetan": "སྡིག་པ་བཤགས་པ།",
        "phonetic": "Dikpa Shakpa",
        "meaning": "Honestly acknowledging past harmful actions and resolving not to repeat them."
      },
      {
        "english": "Rejoicing",
        "tibetan": "རྗེས་སུ་ཡི་རང་བ།",
        "phonetic": "Jesu Yirangwa",
        "meaning": "Delighting in the goodness of others, overcoming jealousy."
      },
      {
        "english": "Requesting Teachings",
        "tibetan": "ཆོས་འཁོར་བསྐོར་བར་བསྐུལ་བ།",
        "phonetic": "Chökhor Korwar Kulwa",
        "meaning": "Inviting teachers to share wisdom for the benefit of all."
      },
      {
        "english": "Beseeching to Remain",
        "tibetan": "མྱ་ངན་ལས་མི་འདའ་བར་གསོལ་བ།",
        "phonetic": "Nyangdé Mindawar Sölwa",
        "meaning": "Asking awakened guides to remain long in the world."
      },
      {
        "english": "Dedication",
        "tibetan": "དགེ་བ་བསྔོ་བ།",
        "phonetic": "Gewa Ngowa",
        "meaning": "Sharing all accumulated goodness so every being may attain peace."
      }
    ]
  },
  {
    "id": "noble-eightfold-path",
    "title": "Noble Eightfold Path",
    "tibetan": "འཕགས་ལམ་ཡན་ལག་བརྒྱད།",
    "phonetic": "Paklam Yenlak Gyé",
    "category": "Core Philosophy",
    "count": 8,
    "desc": "The Buddha’s practical eight-part roadmap for ethical living, mental clarity, and liberating insight.",
    "related": [
      "four-noble-truths",
      "three-higher-trainings",
      "ten-non-virtues"
    ],
    "items": [
      {
        "english": "Right View",
        "tibetan": "ཡང་དག་པའི་ལྟ་བ།",
        "phonetic": "Yangdakpé Tawa",
        "meaning": "Understanding the Four Noble Truths and the law of cause and effect."
      },
      {
        "english": "Right Intention",
        "tibetan": "ཡང་དག་པའི་རྟོག་པ།",
        "phonetic": "Yangdakpé Tokpa",
        "meaning": "Cultivating renunciation, goodwill, and harmlessness."
      },
      {
        "english": "Right Speech",
        "tibetan": "ཡང་དག་པའི་ངག",
        "phonetic": "Yangdakpé Ngak",
        "meaning": "Speaking truthfully, kindly, harmoniously, and meaningfully."
      },
      {
        "english": "Right Action",
        "tibetan": "ཡང་དག་པའི་ལས་ཀྱི་མཐའ།",
        "phonetic": "Yangdakpé Lé kyi Ta",
        "meaning": "Refraining from killing, stealing, and sexual misconduct."
      },
      {
        "english": "Right Livelihood",
        "tibetan": "ཡང་དག་པའི་འཚོ་བ།",
        "phonetic": "Yangdakpé Tsowa",
        "meaning": "Earning a living honestly without harming other beings."
      },
      {
        "english": "Right Effort",
        "tibetan": "ཡང་དག་པའི་རྩོལ་བ།",
        "phonetic": "Yangdakpé Tsölwa",
        "meaning": "Nurturing wholesome mental states and abandoning unwholesome ones."
      },
      {
        "english": "Right Mindfulness",
        "tibetan": "ཡང་དག་པའི་དྲན་པ།",
        "phonetic": "Yangdakpé Drenpa",
        "meaning": "Maintaining clear, present awareness of body, feelings, mind, and phenomena."
      },
      {
        "english": "Right Concentration",
        "tibetan": "ཡང་དག་པའི་ཏིང་ངེ་འཛིན།",
        "phonetic": "Yangdakpé Tingngedzin",
        "meaning": "Developing steady, unified meditative absorption."
      }
    ]
  },
  {
    "id": "ten-non-virtues",
    "title": "Ten Non-Virtuous Actions",
    "tibetan": "མི་དགེ་བ་བཅུ།",
    "phonetic": "Migewa Chu",
    "category": "Core Philosophy",
    "count": 10,
    "desc": "Ten harmful actions of body (3), speech (4), and mind (3) to avoid—and whose opposites form the ten virtues.",
    "related": [
      "three-doors",
      "noble-eightfold-path",
      "four-thoughts"
    ],
    "items": [
      {
        "english": "Killing",
        "tibetan": "སྲོག་གཅོད་པ།",
        "phonetic": "Sok Chöpa",
        "meaning": "Body: Taking the life of any sentient being."
      },
      {
        "english": "Stealing",
        "tibetan": "མ་བྱིན་པར་ལེན་པ།",
        "phonetic": "Majinpar Lenpa",
        "meaning": "Body: Taking what has not been freely given."
      },
      {
        "english": "Sexual Misconduct",
        "tibetan": "ལོག་གཡེམ།",
        "phonetic": "Lokyem",
        "meaning": "Body: Causing harm or breaking trust through sexual behavior."
      },
      {
        "english": "Lying",
        "tibetan": "རྫུན་སྨྲ་བ།",
        "phonetic": "Dzün Mawa",
        "meaning": "Speech: Intentionally deceiving others with falsehoods."
      },
      {
        "english": "Divisive Speech",
        "tibetan": "ཕྲ་མ།",
        "phonetic": "Trama",
        "meaning": "Speech: Creating discord or breaking harmony between people."
      },
      {
        "english": "Harsh Speech",
        "tibetan": "ཚིག་རྩུབ།",
        "phonetic": "Tsiktsub",
        "meaning": "Speech: Using abusive, cruel, or wounding words."
      },
      {
        "english": "Idle Gossip",
        "tibetan": "ངག་འཁྱལ།",
        "phonetic": "Ngak Khyal",
        "meaning": "Speech: Meaningless chatter that wastes time and stirs distraction."
      },
      {
        "english": "Covetousness",
        "tibetan": "བརྣབ་སེམས།",
        "phonetic": "Nabsem",
        "meaning": "Mind: Obsessively wishing to possess what belongs to others."
      },
      {
        "english": "Ill Will",
        "tibetan": "གནོད་སེམས།",
        "phonetic": "Nösem",
        "meaning": "Mind: Wishing harm, misfortune, or suffering upon others."
      },
      {
        "english": "Wrong Views",
        "tibetan": "ལོག་ལྟ།",
        "phonetic": "Lokta",
        "meaning": "Mind: Denying cause and effect or the possibility of spiritual growth."
      }
    ]
  },
  {
    "id": "twelve-links",
    "title": "Twelve Links of Dependent Origination",
    "tibetan": "རྟེན་འབྲེལ་ཡན་ལག་བཅུ་གཉིས།",
    "phonetic": "Tendrel Yenlak Chunyi",
    "category": "Core Philosophy",
    "count": 12,
    "desc": "The twelve-step causal chain depicted on the outer rim of the Wheel of Life explaining how samsara perpetuates.",
    "related": [
      "six-realms",
      "three-poisons",
      "four-noble-truths"
    ],
    "items": [
      {
        "english": "Ignorance",
        "tibetan": "མ་རིག་པ།",
        "phonetic": "Marikpa",
        "meaning": "Fundamental misunderstanding of reality (depicted as a blind elder)."
      },
      {
        "english": "Karmic Formations",
        "tibetan": "འདུ་བྱེད།",
        "phonetic": "Dujé",
        "meaning": "Volitional actions that imprint the mind (depicted as a potter)."
      },
      {
        "english": "Consciousness",
        "tibetan": "རྣམ་ཤེས།",
        "phonetic": "Namshé",
        "meaning": "Awareness carrying karmic imprints into a new life (depicted as a monkey)."
      },
      {
        "english": "Name & Form",
        "tibetan": "མིང་གཟུགས།",
        "phonetic": "Mingzuk",
        "meaning": "The emerging mind-body organism (depicted as people in a boat)."
      },
      {
        "english": "Six Sense Sources",
        "tibetan": "སྐྱེ་མཆེད་དྲུག",
        "phonetic": "Kyemché Druk",
        "meaning": "Development of the five physical senses and mind (depicted as a house with six windows)."
      },
      {
        "english": "Contact",
        "tibetan": "རེག་པ།",
        "phonetic": "Rekpa",
        "meaning": "The meeting of sense organ, object, and consciousness (depicted as lovers embracing)."
      },
      {
        "english": "Feeling",
        "tibetan": "ཚོར་བ།",
        "phonetic": "Tsorwa",
        "meaning": "Pleasant, unpleasant, or neutral sensation (depicted as an arrow in the eye)."
      },
      {
        "english": "Craving",
        "tibetan": "སྲེད་པ།",
        "phonetic": "Sepa",
        "meaning": "Thirsting for pleasant feelings and fleeing pain (depicted as a drinker)."
      },
      {
        "english": "Grasping",
        "tibetan": "ལེན་པ།",
        "phonetic": "Lenpa",
        "meaning": "Intensified clinging to objects and views (depicted as picking fruit)."
      },
      {
        "english": "Becoming",
        "tibetan": "སྲིད་པ།",
        "phonetic": "Sipa",
        "meaning": "Ripening of karma propelling the next rebirth (depicted as a pregnant woman)."
      },
      {
        "english": "Birth",
        "tibetan": "སྐྱེ་བ།",
        "phonetic": "Kyewa",
        "meaning": "Entering a new existence (depicted as childbirth)."
      },
      {
        "english": "Aging & Death",
        "tibetan": "རྒ་ཤི།",
        "phonetic": "Gashi",
        "meaning": "Inevitable decay and passing away (depicted as carrying a corpse)."
      }
    ]
  },
  {
    "id": "four-harmonious-friends",
    "title": "Four Harmonious Friends",
    "tibetan": "མཐུན་པ་སྤུན་བཞི།",
    "phonetic": "Tünpa Pün Zhi",
    "category": "Symbols & Art",
    "count": 4,
    "desc": "Beloved mural motif illustrating cooperation, respect for elders, and community harmony.",
    "related": [
      "eight-auspicious-symbols",
      "six-longevity-symbols",
      "four-dignities"
    ],
    "items": [
      {
        "english": "Partridge",
        "tibetan": "བྱ་གོང་མ་སྲེག",
        "phonetic": "Ja Gongma Sek",
        "meaning": "The eldest friend who originally planted the seed of the fruit tree."
      },
      {
        "english": "Rabbit",
        "tibetan": "རི་བོང་།",
        "phonetic": "Ribong",
        "meaning": "Watered the tender sapling as it began to sprout."
      },
      {
        "english": "Monkey",
        "tibetan": "སྤྲེའུ།",
        "phonetic": "Tre’u",
        "meaning": "Fertilized and tended the growing tree."
      },
      {
        "english": "Elephant",
        "tibetan": "གླང་པོ་ཆེ།",
        "phonetic": "Langpoche",
        "meaning": "Protected the tree and carries the others on his back to reach the fruit."
      }
    ]
  },
  {
    "id": "four-dignities",
    "title": "Four Dignities",
    "tibetan": "སྟག་སེང་ཁྱུང་འབྲུག",
    "phonetic": "Tak Seng Khyung Druk",
    "category": "Symbols & Art",
    "count": 4,
    "desc": "The four mythical animals printed at the corners of Tibetan Windhorse prayer flags.",
    "related": [
      "five-prayer-flags",
      "eight-auspicious-symbols",
      "four-cardinal-directions"
    ],
    "items": [
      {
        "english": "Tiger",
        "tibetan": "སྟག",
        "phonetic": "Tak",
        "meaning": "Grounded confidence, discipline, and gentle awareness."
      },
      {
        "english": "Snow Lion",
        "tibetan": "སེང་གེ",
        "phonetic": "Sengé",
        "meaning": "Fearless joy, vibrancy, and clear-minded energy."
      },
      {
        "english": "Garuda",
        "tibetan": "ཁྱུང་།",
        "phonetic": "Khyung",
        "meaning": "Vast perspective, fearlessness, and freedom from hesitation."
      },
      {
        "english": "Dragon",
        "tibetan": "འབྲུག",
        "phonetic": "Druk",
        "meaning": "Thunderous communication, inscrutable power, and majesty."
      }
    ]
  },
  {
    "id": "five-prayer-flags",
    "title": "Five Prayer Flag Colors",
    "tibetan": "དར་ལྕོག་ཁ་དོག་ལྔ།",
    "phonetic": "Darchok Khadok Nga",
    "category": "Symbols & Art",
    "count": 5,
    "desc": "The traditional five-color sequence fluttering across Himalayan passes, harmonizing the five elements.",
    "related": [
      "five-elements",
      "five-buddha-families",
      "four-dignities"
    ],
    "items": [
      {
        "english": "Blue",
        "tibetan": "སྔོན་པོ།",
        "phonetic": "Ngönpo",
        "meaning": "Symbolizes the sky and open space."
      },
      {
        "english": "White",
        "tibetan": "དཀར་པོ།",
        "phonetic": "Karpo",
        "meaning": "Symbolizes air, clouds, and wind."
      },
      {
        "english": "Red",
        "tibetan": "དམར་པོ།",
        "phonetic": "Marpo",
        "meaning": "Symbolizes fire and transformative energy."
      },
      {
        "english": "Green",
        "tibetan": "ལྗང་ཁུ།",
        "phonetic": "Jangkhu",
        "meaning": "Symbolizes water and natural balance."
      },
      {
        "english": "Yellow",
        "tibetan": "སེར་པོ།",
        "phonetic": "Serpo",
        "meaning": "Symbolizes earth and stability."
      }
    ]
  },
  {
    "id": "five-sensory-offerings",
    "title": "Five Sensory Offerings",
    "tibetan": "འདོད་ཡོན་ལྔ།",
    "phonetic": "Döyön Nga",
    "category": "Symbols & Art",
    "count": 5,
    "desc": "Traditional shrine and thangka motifs representing the offering of all five sensory delights.",
    "related": [
      "eight-traditional-offerings",
      "sixteen-offering-goddesses",
      "five-aggregates"
    ],
    "items": [
      {
        "english": "Mirror (Sight)",
        "tibetan": "གཟུགས། / མེ་ལོང་།",
        "phonetic": "Zuk / Melong",
        "meaning": "Represents all beautiful visual forms and clarity."
      },
      {
        "english": "Lute (Sound)",
        "tibetan": "སྒྲ། / པི་ཝང་།",
        "phonetic": "Dra / Piwang",
        "meaning": "Represents harmonious music and melodious speech."
      },
      {
        "english": "Conch of Perfume (Smell)",
        "tibetan": "དྲི། / དྲི་བཟང་།",
        "phonetic": "Dri / Drizang",
        "meaning": "Represents pure, uplifting fragrances."
      },
      {
        "english": "Fruit (Taste)",
        "tibetan": "རོ། / ཤིང་ཏོག",
        "phonetic": "Ro / Shingtok",
        "meaning": "Represents delicious, nourishing flavors."
      },
      {
        "english": "Silk Cloth (Touch)",
        "tibetan": "རེག་བྱ། / དར་ཟབ།",
        "phonetic": "Rekja / Darzab",
        "meaning": "Represents soft, comforting physical sensations."
      }
    ]
  },
  {
    "id": "five-buddha-families",
    "title": "Five Buddha Families",
    "tibetan": "རྒྱལ་བ་རིགས་ལྔ།",
    "phonetic": "Gyalwa Rik Nga",
    "category": "Symbols & Art",
    "count": 5,
    "desc": "The five Dhyani Buddhas of the mandala, each transforming a root affliction into primordial wisdom.",
    "related": [
      "five-elements",
      "five-prayer-flags",
      "three-poisons"
    ],
    "items": [
      {
        "english": "Vairochana (Buddha)",
        "tibetan": "རྣམ་པར་སྣང་མཛད།",
        "phonetic": "Nampar Nangdzé",
        "meaning": "Center, white; transforms ignorance into Dharmadhatu wisdom."
      },
      {
        "english": "Akshobhya (Vajra)",
        "tibetan": "མི་བསྐྱོད་པ།",
        "phonetic": "Mikyöpa",
        "meaning": "East, blue; transforms anger into mirror-like wisdom."
      },
      {
        "english": "Ratnasambhava (Jewel)",
        "tibetan": "རིན་ཆེན་འབྱུང་ལྡན།",
        "phonetic": "Rinchen Jungden",
        "meaning": "South, yellow; transforms pride into wisdom of equanimity."
      },
      {
        "english": "Amitabha (Lotus)",
        "tibetan": "འོད་དཔག་མེད།",
        "phonetic": "Öpakmé",
        "meaning": "West, red; transforms attachment into discriminating wisdom."
      },
      {
        "english": "Amoghasiddhi (Karma)",
        "tibetan": "དོན་ཡོད་གྲུབ་པ།",
        "phonetic": "Dönyö Drubpa",
        "meaning": "North, green; transforms jealousy into all-accomplishing wisdom."
      }
    ]
  },
  {
    "id": "six-longevity-symbols",
    "title": "Six Symbols of Longevity",
    "tibetan": "ཚེ་རིང་རྣམ་དྲུག",
    "phonetic": "Tsering Nam Druk",
    "category": "Symbols & Art",
    "count": 6,
    "desc": "Classic Tibetan painting motif wishing long life, vitality, and harmony with nature.",
    "related": [
      "three-longevity-deities",
      "four-harmonious-friends",
      "eight-auspicious-symbols"
    ],
    "items": [
      {
        "english": "Long-Life Old Man",
        "tibetan": "མི་ཚེ་རིང་།",
        "phonetic": "Mi Tsering",
        "meaning": "Sage-like elder embodying wisdom, vitality, and serene old age."
      },
      {
        "english": "Long-Life Deer",
        "tibetan": "ཤ་བ་ཚེ་རིང་།",
        "phonetic": "Shawa Tsering",
        "meaning": "Symbolizes gentleness, harmony with nature, and health."
      },
      {
        "english": "Long-Life Crane",
        "tibetan": "བྱ་ཚེ་རིང་།",
        "phonetic": "Ja Tsering",
        "meaning": "Represents grace, fidelity, and enduring life."
      },
      {
        "english": "Long-Life Tree",
        "tibetan": "ཤིང་ཚེ་རིང་།",
        "phonetic": "Shing Tsering",
        "meaning": "Evergreen pine or peach tree symbolizing resilience through all seasons."
      },
      {
        "english": "Long-Life Rock",
        "tibetan": "བྲག་ཚེ་རིང་།",
        "phonetic": "Drak Tsering",
        "meaning": "Unshakeable stability and permanence."
      },
      {
        "english": "Long-Life Water",
        "tibetan": "ཆུ་ཚེ་རིང་།",
        "phonetic": "Chu Tsering",
        "meaning": "Continuously flowing spring representing renewal and nourishment."
      }
    ]
  },
  {
    "id": "seven-royal-emblems",
    "title": "Seven Royal Emblems",
    "tibetan": "རྒྱལ་སྲིད་སྣ་བདུན།",
    "phonetic": "Gyalsi Na Dün",
    "category": "Symbols & Art",
    "count": 7,
    "desc": "The seven precious possessions of an enlightened universal monarch, often offered on Tibetan altars.",
    "related": [
      "eight-auspicious-symbols",
      "eight-auspicious-substances",
      "three-dharma-kings"
    ],
    "items": [
      {
        "english": "Precious Wheel",
        "tibetan": "འཁོར་ལོ་རིན་པོ་ཆེ།",
        "phonetic": "Khorlo Rinpoche",
        "meaning": "Golden thousand-spoked wheel symbolizing righteous leadership."
      },
      {
        "english": "Precious Jewel",
        "tibetan": "ནོར་བུ་རིན་པོ་ཆེ།",
        "phonetic": "Norbu Rinpoche",
        "meaning": "Wish-fulfilling gem radiating light and dispelling poverty."
      },
      {
        "english": "Precious Queen",
        "tibetan": "བཙུན་མོ་རིན་པོ་ཆེ།",
        "phonetic": "Tsünmo Rinpoche",
        "meaning": "Embodies harmony, devotion, and nurturing care."
      },
      {
        "english": "Precious Minister",
        "tibetan": "བློན་པོ་རིན་པོ་ཆེ།",
        "phonetic": "Lönpo Rinpoche",
        "meaning": "Represents wise counsel, clarity, and skillful governance."
      },
      {
        "english": "Precious Elephant",
        "tibetan": "གླང་པོ་རིན་པོ་ཆེ།",
        "phonetic": "Langpo Rinpoche",
        "meaning": "Symbolizes immense strength, steadiness, and gentle power."
      },
      {
        "english": "Precious Horse",
        "tibetan": "རྟ་མཆོག་རིན་པོ་ཆེ།",
        "phonetic": "Tachok Rinpoche",
        "meaning": "Represents swiftness, diligence, and carrying the Dharma everywhere."
      },
      {
        "english": "Precious General",
        "tibetan": "དམག་དཔོན་རིན་པོ་ཆེ།",
        "phonetic": "Makpön Rinpoche",
        "meaning": "Protects the realm and conquers inner and outer obstacles."
      }
    ]
  },
  {
    "id": "eight-auspicious-symbols",
    "title": "Eight Auspicious Symbols",
    "tibetan": "བཀྲ་ཤིས་རྟགས་བརྒྱད།",
    "phonetic": "Tashi Tak Gyé",
    "category": "Symbols & Art",
    "count": 8,
    "desc": "The most iconic visual motifs in Tibetan art, painted on doorways, textiles, and temples to invite blessing.",
    "related": [
      "eight-auspicious-substances",
      "seven-royal-emblems",
      "four-harmonious-friends"
    ],
    "items": [
      {
        "english": "Precious Parasol",
        "tibetan": "རིན་ཆེན་གདུགས།",
        "phonetic": "Rinchen Duk",
        "meaning": "Protection from harm and the cooling shade of spiritual refuge."
      },
      {
        "english": "Golden Fish",
        "tibetan": "གསེར་ཉ།",
        "phonetic": "Sernya",
        "meaning": "Fearlessness, harmony, and swimming freely through life’s ocean."
      },
      {
        "english": "Treasure Vase",
        "tibetan": "གཏེར་ཆེན་པོའི་བུམ་པ།",
        "phonetic": "Ter Chenpö Bumpa",
        "meaning": "Inexhaustible spiritual and material abundance."
      },
      {
        "english": "Lotus Flower",
        "tibetan": "པདྨ།",
        "phonetic": "Pema",
        "meaning": "Purity and awakening rising unstained from muddy waters."
      },
      {
        "english": "White Conch",
        "tibetan": "དུང་དཀར་གཡས་འཁྱིལ།",
        "phonetic": "Dungkar Yékhyil",
        "meaning": "The deep, far-reaching sound of the Dharma waking beings from ignorance."
      },
      {
        "english": "Endless Knot",
        "tibetan": "དཔལ་བེའུ།",
        "phonetic": "Palbe’u",
        "meaning": "Interdependence and the inseparable union of wisdom and compassion."
      },
      {
        "english": "Victory Banner",
        "tibetan": "རྒྱལ་མཚན།",
        "phonetic": "Gyaltsen",
        "meaning": "Triumph of wisdom over inner obstacles and afflictions."
      },
      {
        "english": "Wheel of Dharma",
        "tibetan": "ཆོས་ཀྱི་འཁོར་ལོ།",
        "phonetic": "Chökyi Khorlo",
        "meaning": "The Buddha’s teachings turning continuously to guide all beings."
      }
    ]
  },
  {
    "id": "eight-auspicious-substances",
    "title": "Eight Auspicious Substances",
    "tibetan": "བཀྲ་ཤིས་རྫས་བརྒྱད།",
    "phonetic": "Tashi Dzé Gyé",
    "category": "Symbols & Art",
    "count": 8,
    "desc": "Eight sacred objects offered to Shakyamuni Buddha, symbolizing purity, healing, and auspiciousness.",
    "related": [
      "eight-auspicious-symbols",
      "seven-royal-emblems",
      "eight-traditional-offerings"
    ],
    "items": [
      {
        "english": "Mirror",
        "tibetan": "མེ་ལོང་།",
        "phonetic": "Melong",
        "meaning": "Offered by goddess Öchangma; symbolizes clear, unobstructed mind."
      },
      {
        "english": "Ghiwang (Medicine)",
        "tibetan": "གི་ཝང་།",
        "phonetic": "Giwang",
        "meaning": "Precious medicinal substance symbolizing freedom from illness."
      },
      {
        "english": "Yogurt",
        "tibetan": "ཞོ།",
        "phonetic": "Zho",
        "meaning": "Offered by Sujata before enlightenment; symbolizes essence and nourishment."
      },
      {
        "english": "Durva Grass",
        "tibetan": "རྩྭ་དུར་བ།",
        "phonetic": "Tsa Durwa",
        "meaning": "Offered for the Buddha’s seat; symbolizes resilience and longevity."
      },
      {
        "english": "Bilva Fruit",
        "tibetan": "ཤིང་ཏོག་བིལ་བ།",
        "phonetic": "Shingtok Bilwa",
        "meaning": "Offered by Brahma; symbolizes the ripening of wholesome actions."
      },
      {
        "english": "Right-Turning Conch",
        "tibetan": "དུང་དཀར་གཡས་འཁྱིལ།",
        "phonetic": "Dungkar Yékhyil",
        "meaning": "Offered by Indra; symbolizes the far-reaching voice of truth."
      },
      {
        "english": "Vermilion (Li-tri)",
        "tibetan": "ལི་ཁྲི།",
        "phonetic": "Litri",
        "meaning": "Red mineral powder symbolizing vitality and command of the Dharma."
      },
      {
        "english": "White Mustard Seed",
        "tibetan": "ཡུངས་དཀར།",
        "phonetic": "Yungkar",
        "meaning": "Offered by Vajrapani; symbolizes clearing away obstacles."
      }
    ]
  },
  {
    "id": "eight-traditional-offerings",
    "title": "Eight Traditional Offerings",
    "tibetan": "མཆོད་པ་རྣམ་བརྒྱད།",
    "phonetic": "Chöpa Nam Gyé",
    "category": "Symbols & Art",
    "count": 8,
    "desc": "The classic row of seven or eight water-and-light offerings arranged daily on Tibetan home shrines.",
    "related": [
      "five-sensory-offerings",
      "seven-limb-prayer",
      "sixteen-offering-goddesses"
    ],
    "items": [
      {
        "english": "Drinking Water",
        "tibetan": "མཆོད་ཡོན།",
        "phonetic": "Chöyön",
        "meaning": "Cool, pure water offered to welcome honored guests."
      },
      {
        "english": "Foot-Washing Water",
        "tibetan": "ཞབས་བསིལ།",
        "phonetic": "Zhapsil",
        "meaning": "Water offered to cleanse away dust and fatigue."
      },
      {
        "english": "Flowers",
        "tibetan": "མེ་ཏོག",
        "phonetic": "Metok",
        "meaning": "Beauty and generosity blooming without attachment."
      },
      {
        "english": "Incense",
        "tibetan": "བདུག་སྤོས།",
        "phonetic": "Dukpö",
        "meaning": "Fragrance symbolizing the far-reaching scent of ethical conduct."
      },
      {
        "english": "Light (Butter Lamp)",
        "tibetan": "མར་མེ།",
        "phonetic": "Marmé",
        "meaning": "Illumination dispelling the darkness of ignorance."
      },
      {
        "english": "Perfumed Water",
        "tibetan": "དྲི་ཆབ།",
        "phonetic": "Drichab",
        "meaning": "Scented water representing mental purity and devotion."
      },
      {
        "english": "Food",
        "tibetan": "ཞལ་ཟས།",
        "phonetic": "Zhalzé",
        "meaning": "Nourishment symbolizing the sustenance of meditative concentration."
      },
      {
        "english": "Music",
        "tibetan": "རོལ་མོ།",
        "phonetic": "Rölmo",
        "meaning": "Harmonious sound representing the joyful proclamation of wisdom."
      }
    ]
  },
  {
    "id": "eight-great-stupas",
    "title": "Eight Great Stupas",
    "tibetan": "བདེ་གཤེགས་མཆོད་རྟེན་བརྒྱད།",
    "phonetic": "Deshek Chörten Gyé",
    "category": "Symbols & Art",
    "count": 8,
    "desc": "Eight distinct architectural stupa forms commemorating pivotal events in the Buddha’s life.",
    "related": [
      "twelve-deeds",
      "four-festivals",
      "eight-auspicious-symbols"
    ],
    "items": [
      {
        "english": "Lotus Blossom Stupa",
        "tibetan": "པད་སྤུངས་མཆོད་རྟེན།",
        "phonetic": "Pepung Chörten",
        "meaning": "Commemorates the Buddha’s birth in Lumbini."
      },
      {
        "english": "Enlightenment Stupa",
        "tibetan": "བྱང་ཆུབ་མཆོད་རྟེན།",
        "phonetic": "Jangchub Chörten",
        "meaning": "Commemorates the Buddha’s awakening in Bodhgaya."
      },
      {
        "english": "Many Doors Stupa",
        "tibetan": "བཀྲ་ཤིས་སྒོ་མང་མཆོད་རྟེན།",
        "phonetic": "Tashi Gomang Chörten",
        "meaning": "Commemorates the first turning of the Dharma wheel in Sarnath."
      },
      {
        "english": "Great Miracles Stupa",
        "tibetan": "ཆོ་འཕྲུལ་མཆོད་རྟེན།",
        "phonetic": "Chotrül Chörten",
        "meaning": "Commemorates the Buddha’s display of miracles in Shravasti."
      },
      {
        "english": "Descent from Heaven Stupa",
        "tibetan": "ལྷ་བབས་མཆོད་རྟེན།",
        "phonetic": "Lhabab Chörten",
        "meaning": "Commemorates the Buddha’s return from Tushita heaven at Sankashya."
      },
      {
        "english": "Reconciliation Stupa",
        "tibetan": "དབྱེན་ཟླུམ་མཆོད་རྟེན།",
        "phonetic": "Yendum Chörten",
        "meaning": "Commemorates healing a schism within the Sangha in Rajgir."
      },
      {
        "english": "Complete Victory Stupa",
        "tibetan": "རྣམ་རྒྱལ་མཆོད་རྟེན།",
        "phonetic": "Namgyal Chörten",
        "meaning": "Commemorates the Buddha extending his lifespan in Vaishali."
      },
      {
        "english": "Parinirvana Stupa",
        "tibetan": "མྱང་འདས་མཆོད་རྟེན།",
        "phonetic": "Nyangdé Chörten",
        "meaning": "Commemorates the Buddha’s final passing in Kushinagar."
      }
    ]
  },
  {
    "id": "sixteen-offering-goddesses",
    "title": "Sixteen Offering Goddesses",
    "tibetan": "མཆོད་པའི་ལྷ་མོ་བཅུ་དྲུག",
    "phonetic": "Chöpé Lhamo Chudruk",
    "category": "Symbols & Art",
    "count": 16,
    "desc": "Sixteen celestial goddesses in tantric iconography bearing music, dance, and sensory offerings.",
    "related": [
      "eight-traditional-offerings",
      "five-sensory-offerings",
      "twenty-one-taras"
    ],
    "items": [
      {
        "english": "Lute Goddess",
        "tibetan": "པི་ཝང་མ།",
        "phonetic": "Piwangma",
        "meaning": "Plays the lute (piwang)."
      },
      {
        "english": "Flute Goddess",
        "tibetan": "གླིང་བུ་མ།",
        "phonetic": "Lingbuma",
        "meaning": "Plays the transverse flute."
      },
      {
        "english": "Clay Drum Goddess",
        "tibetan": "རྫ་རྔ་མ།",
        "phonetic": "Dzangama",
        "meaning": "Plays the clay drum."
      },
      {
        "english": "Double-Headed Drum Goddess",
        "tibetan": "རྔ་ཟླུམ་མ།",
        "phonetic": "Ngadumma",
        "meaning": "Plays the round drum."
      },
      {
        "english": "Laughter Goddess",
        "tibetan": "བཞད་མ།",
        "phonetic": "Zhema",
        "meaning": "Offers joyful laughter and delight."
      },
      {
        "english": "Grace Goddess",
        "tibetan": "སྒེག་མོ་མ།",
        "phonetic": "Gekmoma",
        "meaning": "Offers graceful bearing and beauty."
      },
      {
        "english": "Song Goddess",
        "tibetan": "གླུ་མ།",
        "phonetic": "Luma",
        "meaning": "Offers melodious singing."
      },
      {
        "english": "Dance Goddess",
        "tibetan": "གར་མ།",
        "phonetic": "Garma",
        "meaning": "Offers sacred dance movements."
      },
      {
        "english": "Flower Goddess",
        "tibetan": "མེ་ཏོག་མ།",
        "phonetic": "Metokma",
        "meaning": "Offers blossoms and garlands."
      },
      {
        "english": "Incense Goddess",
        "tibetan": "བདུག་སྤོས་མ།",
        "phonetic": "Dukpöma",
        "meaning": "Offers fragrant incense smoke."
      },
      {
        "english": "Lamp Goddess",
        "tibetan": "མར་མེ་མ།",
        "phonetic": "Marméma",
        "meaning": "Offers illuminating butter lamps."
      },
      {
        "english": "Perfume Goddess",
        "tibetan": "དྲི་ཆབ་མ།",
        "phonetic": "Drichabma",
        "meaning": "Offers scented water."
      },
      {
        "english": "Mirror (Form) Goddess",
        "tibetan": "གཟུགས་རྡོ་རྗེ་མ།",
        "phonetic": "Zuk Dorjema",
        "meaning": "Offers visual beauty (mirror)."
      },
      {
        "english": "Taste Goddess",
        "tibetan": "རོ་རྡོ་རྗེ་མ།",
        "phonetic": "Ro Dorjema",
        "meaning": "Offers exquisite nectar and flavors."
      },
      {
        "english": "Touch Goddess",
        "tibetan": "རེག་བྱ་རྡོ་རྗེ་མ།",
        "phonetic": "Rekja Dorjema",
        "meaning": "Offers soft heavenly garments."
      },
      {
        "english": "Dharmadhatu Goddess",
        "tibetan": "ཆོས་དབྱིངས་རྡོ་རྗེ་མ།",
        "phonetic": "Chöying Dorjema",
        "meaning": "Offers the realization of pure awareness."
      }
    ]
  },
  {
    "id": "thirty-two-marks",
    "title": "Thirty-Two Major Marks of a Buddha",
    "tibetan": "མཚན་བཟང་སོ་གཉིས།",
    "phonetic": "Tsen Zang Sonyi",
    "category": "Symbols & Art",
    "count": 32,
    "desc": "The thirty-two classical physical signs of an enlightened Buddha used as canons of sacred sculpture and painting.",
    "related": [
      "twelve-deeds",
      "eight-great-stupas",
      "three-jewels"
    ],
    "items": [
      {
        "english": "Wheel-marked soles",
        "tibetan": "ཕྱག་ཞབས་འཁོར་ལོའི་མཚན་ཅན།",
        "phonetic": "Chakzhab Khorlö Tsenchen",
        "meaning": "Thousand-spoked wheels naturally imprinted on palms and soles."
      },
      {
        "english": "Flat, well-planted feet",
        "tibetan": "ཞབས་ཤིན་ཏུ་གནས་པ།",
        "phonetic": "Zhab Shintu Nepa",
        "meaning": "Feet resting evenly and firmly upon the earth."
      },
      {
        "english": "Webbed fingers & toes",
        "tibetan": "ཕྱག་ཞབས་དྲ་བས་འབྲེལ་བ།",
        "phonetic": "Chakzhab Drawé Drelwa",
        "meaning": "Delicate webs of light uniting fingers and toes."
      },
      {
        "english": "Soft, supple hands & feet",
        "tibetan": "ཕྱག་ཞབས་འཇམ་ཞིང་གཞོན་ཤ་ཅན།",
        "phonetic": "Chakzhab Jamzhing Zhönshachen",
        "meaning": "Youthful, tender palms and soles."
      },
      {
        "english": "Seven convex body parts",
        "tibetan": "སྐུ་བདུན་མཐོ་བ།",
        "phonetic": "Ku Dün Towa",
        "meaning": "Hands, feet, shoulders, and nape of neck evenly rounded."
      },
      {
        "english": "Long, slender fingers",
        "tibetan": "སོར་མོ་རིང་བ།",
        "phonetic": "Sormo Ringwa",
        "meaning": "Gracefully proportioned, tapered fingers."
      },
      {
        "english": "Broad, well-formed heels",
        "tibetan": "རྟིང་པ་ཡངས་པ།",
        "phonetic": "Tingpa Yangpa",
        "meaning": "Wide, supportive heels signifying longevity."
      },
      {
        "english": "Tall, straight physique",
        "tibetan": "སྐུ་ཆེ་ཞིང་དྲང་བ།",
        "phonetic": "Ku Chezhing Drangwa",
        "meaning": "Upright, dignified, and majestic stature."
      },
      {
        "english": "Unprotruding ankles",
        "tibetan": "ཞབས་ཀྱི་ལོང་བུ་མི་མངོན་པ།",
        "phonetic": "Zhab kyi Longbu Mingönpa",
        "meaning": "Smooth, well-padded ankle joints."
      },
      {
        "english": "Upward-curling body hair",
        "tibetan": "སྤུ་གྱེན་དུ་ཕྱོགས་པ།",
        "phonetic": "Pu Gyendu Chokpa",
        "meaning": "Fine hairs pointing gracefully upward."
      },
      {
        "english": "Antelope-like calves",
        "tibetan": "བྱིན་པ་ཨེ་ན་ཡ་འདྲ་བ།",
        "phonetic": "Jinpa Enaya Drawa",
        "meaning": "Sleek, swift calves like a royal antelope."
      },
      {
        "english": "Long arms reaching knees",
        "tibetan": "ཕྱག་རིང་ཞིང་མཛེས་པ།",
        "phonetic": "Chak Ringzhing Dzepa",
        "meaning": "Arms extending effortlessly to the knees without bending."
      },
      {
        "english": "Retracted private organ",
        "tibetan": "འདོམས་ཀྱི་སྦ་བ་སྦུབས་སུ་ནུབ་པ།",
        "phonetic": "Dom kyi Bawa Bubsu Nubpa",
        "meaning": "Sheathed like a noble stallion, signifying pure restraint."
      },
      {
        "english": "Golden-hued complexion",
        "tibetan": "པགས་པ་གསེར་མདོག་ཅན།",
        "phonetic": "Pakpa Serdokchen",
        "meaning": "Radiant, warm golden luster of the skin."
      },
      {
        "english": "Fine, smooth skin",
        "tibetan": "པགས་པ་སྲབ་ཅིང་འཇམ་པ།",
        "phonetic": "Pakpa Sabching Jampa",
        "meaning": "So smooth that dust and dirt do not cling to it."
      },
      {
        "english": "Single right-curling hairs",
        "tibetan": "བ་སྤུ་རེ་རེ་ནས་གཡས་སུ་འཁྱིལ་བ།",
        "phonetic": "Bapu Reré né Yésu Khyilwa",
        "meaning": "Each pore holds one dark-blue hair curling clockwise."
      },
      {
        "english": "Lion-like torso",
        "tibetan": "རོ་སྟོད་སེང་གེ་འདྲ་བ།",
        "phonetic": "Rotö Sengé Drawa",
        "meaning": "Broad, fearless upper chest like a lion."
      },
      {
        "english": "Full between shoulders",
        "tibetan": "ཐལ་གོང་རྒྱས་པ།",
        "phonetic": "Talgong Gyepa",
        "meaning": "Smooth, muscular fullness across the upper back."
      },
      {
        "english": "Proportioned like a banyan",
        "tibetan": "ཤིང་ནྱ་གྲོ་དྷ་ལྟར་ཆུ་ཞེང་གབ་པ།",
        "phonetic": "Nyagrodha Tar Chuzheng Gabpa",
        "meaning": "Arm span equals full height in perfect symmetry."
      },
      {
        "english": "Evenly rounded shoulders",
        "tibetan": "དཔུང་མགོ་ཤིན་ཏུ་ཟླུམ་པ།",
        "phonetic": "Punggo Shintu Dumpa",
        "meaning": "Smoothly contoured, strong shoulders."
      },
      {
        "english": "Supreme sense of taste",
        "tibetan": "རོ་བྲོ་བའི་མཆོག་དང་ལྡན་པ།",
        "phonetic": "Ro Drowé Chok dang Denpa",
        "meaning": "Even plain food tastes like ambrosia."
      },
      {
        "english": "Forty even teeth",
        "tibetan": "ཚེམས་བཞི་བཅུ་མངའ་བ།",
        "phonetic": "Tsem Zhichu Ngawa",
        "meaning": "A complete, harmonious set of forty teeth."
      },
      {
        "english": "Evenly aligned teeth",
        "tibetan": "ཚེམས་མཉམ་པ།",
        "phonetic": "Tsem Nyampa",
        "meaning": "Perfectly level without irregularity."
      },
      {
        "english": "No gaps between teeth",
        "tibetan": "ཚེམས་ཐགས་བཟང་བ།",
        "phonetic": "Tsem Tak Zangwa",
        "meaning": "Closely set together signifying harmonious speech."
      },
      {
        "english": "Radiantly white teeth",
        "tibetan": "ཚེམས་ཤིན་ཏུ་དཀར་བ།",
        "phonetic": "Tsem Shintu Karwa",
        "meaning": "Luminous white like snow or conch."
      },
      {
        "english": "Lion-like jaw",
        "tibetan": "འགྲམ་པ་སེང་གེ་འདྲ་བ།",
        "phonetic": "Drampa Sengé Drawa",
        "meaning": "Full, noble jawline."
      },
      {
        "english": "Long, slender tongue",
        "tibetan": "ལྗགས་རིང་ཞིང་སྲབ་པ།",
        "phonetic": "Jak Ringzhing Sabpa",
        "meaning": "Signifying completely truthful, eloquent speech."
      },
      {
        "english": "Brahma-like voice",
        "tibetan": "ཚངས་པའི་དབྱངས་ལྡན་པ།",
        "phonetic": "Tsangpé Yang Denpa",
        "meaning": "Melodious, deep voice heard clearly by all."
      },
      {
        "english": "Deep-blue eyes",
        "tibetan": "སྤྱན་མཐོན་མཐིང་།",
        "phonetic": "Chen Tönting",
        "meaning": "Clear eyes the color of sapphire."
      },
      {
        "english": "Cow-like eyelashes",
        "tibetan": "རྫི་མ་བ་མཆོག་གི་འདྲ་བ།",
        "phonetic": "Dzima Bachok gi Drawa",
        "meaning": "Thick, neat, and unentangled lashes."
      },
      {
        "english": "White curl between brows (Urna)",
        "tibetan": "མཛོད་སྤུ་དཀར་པོ།",
        "phonetic": "Dzöpu Karpo",
        "meaning": "Soft clockwise curl of white hair radiating light."
      },
      {
        "english": "Crown protuberance (Ushnisha)",
        "tibetan": "དབུ་གཙུག་ཏོར་དང་ལྡན་པ།",
        "phonetic": "U Tsuktor dang Denpa",
        "meaning": "Elevated crown symbolizing supreme transcendent wisdom."
      }
    ]
  },
  {
    "id": "three-realms",
    "title": "Three Realms of Existence",
    "tibetan": "ཁམས་གསུམ།",
    "phonetic": "Kham Sum",
    "category": "Time & Cosmos",
    "count": 3,
    "desc": "The three overarching planes of Buddhist cosmology classified by subtlety of consciousness.",
    "related": [
      "six-realms",
      "four-great-continents",
      "four-thoughts"
    ],
    "items": [
      {
        "english": "Desire Realm",
        "tibetan": "འདོད་ཁམས།",
        "phonetic": "Dökham",
        "meaning": "Realm of sensory craving; includes humans, animals, hungry ghosts, hells, and lower gods."
      },
      {
        "english": "Form Realm",
        "tibetan": "གཟུགས་ཁམས།",
        "phonetic": "Zukkham",
        "meaning": "Subtle, radiant realms attained through deep meditative absorption (dhyana)."
      },
      {
        "english": "Formless Realm",
        "tibetan": "གཟུགས་མེད་ཁམས།",
        "phonetic": "Zukmé Kham",
        "meaning": "Purely mental states of boundless space, consciousness, nothingness, and subtle awareness."
      }
    ]
  },
  {
    "id": "four-seasons",
    "title": "Four Seasons",
    "tibetan": "དུས་བཞི།",
    "phonetic": "Dü Zhi",
    "category": "Time & Cosmos",
    "count": 4,
    "desc": "The four seasonal cycles shaping agricultural, nomadic, and festival life on the Tibetan plateau.",
    "related": [
      "twelve-months",
      "four-festivals",
      "five-astrological-elements"
    ],
    "items": [
      {
        "english": "Spring",
        "tibetan": "དཔྱིད་ཀ",
        "phonetic": "Chika",
        "meaning": "Season of thawing snow, crisp winds, and planting highland barley."
      },
      {
        "english": "Summer",
        "tibetan": "དབྱར་ཁ།",
        "phonetic": "Yarkha",
        "meaning": "Warm monsoon season when highland pastures bloom green."
      },
      {
        "english": "Autumn",
        "tibetan": "སྟོན་ཀ",
        "phonetic": "Tönka",
        "meaning": "Clear skies, golden valleys, and the annual harvest."
      },
      {
        "english": "Winter",
        "tibetan": "དགུན་ཁ།",
        "phonetic": "Günkha",
        "meaning": "Cold, bright season of hearth gatherings and year-end rituals."
      }
    ]
  },
  {
    "id": "four-cardinal-directions",
    "title": "Four Cardinal Directions",
    "tibetan": "ཕྱོགས་བཞི།",
    "phonetic": "Chok Zhi",
    "category": "Time & Cosmos",
    "count": 4,
    "desc": "The four primary compass directions anchoring Tibetan geography, mandalas, and temple orientation.",
    "related": [
      "ten-directions",
      "four-heavenly-kings",
      "four-great-continents"
    ],
    "items": [
      {
        "english": "East",
        "tibetan": "ཤར།",
        "phonetic": "Shar",
        "meaning": "Direction of the rising sun; traditionally placed at the front of mandalas."
      },
      {
        "english": "South",
        "tibetan": "ལྷོ།",
        "phonetic": "Lho",
        "meaning": "Direction of warmth, richness, and growth."
      },
      {
        "english": "West",
        "tibetan": "ནུབ།",
        "phonetic": "Nub",
        "meaning": "Direction of the setting sun and Amitabha’s pure land, Dewachen."
      },
      {
        "english": "North",
        "tibetan": "བྱང་།",
        "phonetic": "Jang",
        "meaning": "Direction of the northern plains and enlightened activity."
      }
    ]
  },
  {
    "id": "four-great-continents",
    "title": "Four Great Continents",
    "tibetan": "གླིང་བཞི།",
    "phonetic": "Ling Zhi",
    "category": "Time & Cosmos",
    "count": 4,
    "desc": "The four classical continents surrounding Mount Meru in traditional Abhidharma cosmology.",
    "related": [
      "four-cardinal-directions",
      "three-realms",
      "six-realms"
    ],
    "items": [
      {
        "english": "East (Videha)",
        "tibetan": "ཤར་ལུས་འཕགས་པོ།",
        "phonetic": "Shar Lüpakpo",
        "meaning": "Half-moon shaped continent; inhabitants are tall, calm, and long-lived."
      },
      {
        "english": "South (Jambudvipa)",
        "tibetan": "ལྷོ་འཛམ་བུ་གླིང་།",
        "phonetic": "Lho Dzambuling",
        "meaning": "Trapezoid-shaped continent—our human world, where Buddhas appear."
      },
      {
        "english": "West (Godaniya)",
        "tibetan": "ནུབ་བ་ལང་སྤྱོད།",
        "phonetic": "Nub Balangchö",
        "meaning": "Round continent known for abundance of cattle and wealth."
      },
      {
        "english": "North (Uttarakuru)",
        "tibetan": "བྱང་སྒྲ་མི་སྙན།",
        "phonetic": "Jang Draminyen",
        "meaning": "Square continent of natural abundance where food grows without farming."
      }
    ]
  },
  {
    "id": "five-elements",
    "title": "Five Great Elements",
    "tibetan": "འབྱུང་བ་ལྔ།",
    "phonetic": "Jungwa Nga",
    "category": "Time & Cosmos",
    "count": 5,
    "desc": "The five elemental forces underlying Tibetan medicine, cosmology, and the colors of prayer flags.",
    "related": [
      "five-prayer-flags",
      "five-astrological-elements",
      "three-humors"
    ],
    "items": [
      {
        "english": "Earth",
        "tibetan": "ས།",
        "phonetic": "Sa",
        "meaning": "Solidity, physical structure, and grounding support."
      },
      {
        "english": "Water",
        "tibetan": "ཆུ།",
        "phonetic": "Chu",
        "meaning": "Cohesion, fluidity, and nourishing moisture."
      },
      {
        "english": "Fire",
        "tibetan": "མེ།",
        "phonetic": "Me",
        "meaning": "Heat, digestion, vitality, and maturation."
      },
      {
        "english": "Wind",
        "tibetan": "རླུང་།",
        "phonetic": "Lung",
        "meaning": "Movement, breath, circulation, and mental energy."
      },
      {
        "english": "Space",
        "tibetan": "ནམ་མཁའ།",
        "phonetic": "Namkha",
        "meaning": "Open expanse allowing the other four elements to exist and interact."
      }
    ]
  },
  {
    "id": "five-astrological-elements",
    "title": "Five Astrological Elements",
    "tibetan": "འབྱུང་ཁམས་ལྔ།",
    "phonetic": "Jung Kham Nga",
    "category": "Time & Cosmos",
    "count": 5,
    "desc": "The five elemental phases paired with the 12 animals to form the Tibetan calendar’s 60-year cycle.",
    "related": [
      "rabjung-cycle",
      "twelve-animal-signs",
      "five-elements"
    ],
    "items": [
      {
        "english": "Wood",
        "tibetan": "ཤིང་།",
        "phonetic": "Shing",
        "meaning": "Growth, flexibility, creativity, and spring energy."
      },
      {
        "english": "Fire",
        "tibetan": "མེ།",
        "phonetic": "Me",
        "meaning": "Warmth, clarity, dynamism, and summer energy."
      },
      {
        "english": "Earth",
        "tibetan": "ས།",
        "phonetic": "Sa",
        "meaning": "Stability, grounding, and seasonal transitions."
      },
      {
        "english": "Iron (Metal)",
        "tibetan": "ལྕགས།",
        "phonetic": "Chak",
        "meaning": "Strength, precision, structure, and autumn energy."
      },
      {
        "english": "Water",
        "tibetan": "ཆུ།",
        "phonetic": "Chu",
        "meaning": "Flow, adaptability, depth, and winter energy."
      }
    ]
  },
  {
    "id": "six-realms",
    "title": "Six Realms of Samsara",
    "tibetan": "འགྲོ་བ་རིགས་དྲུག",
    "phonetic": "Drowa Rik Druk",
    "category": "Time & Cosmos",
    "count": 6,
    "desc": "The six states of cyclic existence depicted in the Wheel of Life, shaped by predominant mental habits.",
    "related": [
      "three-poisons",
      "twelve-links",
      "three-realms"
    ],
    "items": [
      {
        "english": "God Realm",
        "tibetan": "ལྷ།",
        "phonetic": "Lha",
        "meaning": "Long-lived bliss, yet blinded by pride and complacency."
      },
      {
        "english": "Demi-God Realm",
        "tibetan": "ལྷ་མ་ཡིན།",
        "phonetic": "Lhamayin",
        "meaning": "Powerful beings consumed by jealousy and constant rivalry."
      },
      {
        "english": "Human Realm",
        "tibetan": "མི།",
        "phonetic": "Mi",
        "meaning": "Balanced mix of joy and hardship, ideal for spiritual awakening."
      },
      {
        "english": "Animal Realm",
        "tibetan": "དུད་འགྲོ།",
        "phonetic": "Düdro",
        "meaning": "Marked by instinct, fear of predation, and confusion."
      },
      {
        "english": "Hungry Ghost Realm",
        "tibetan": "ཡི་དྭགས།",
        "phonetic": "Yidak",
        "meaning": "Driven by intense craving and perpetual dissatisfaction."
      },
      {
        "english": "Hell Realm",
        "tibetan": "དམྱལ་བ།",
        "phonetic": "Nyalwa",
        "meaning": "Extreme heat or cold born from intense anger and hatred."
      }
    ]
  },
  {
    "id": "seven-days",
    "title": "Seven Days of the Week",
    "tibetan": "གཟའ་བདུན།",
    "phonetic": "Za Dün",
    "category": "Time & Cosmos",
    "count": 7,
    "desc": "The seven planetary days used in daily Tibetan speech, each prefixed with Za (planet).",
    "related": [
      "twelve-months",
      "four-seasons",
      "twenty-eight-mansions"
    ],
    "items": [
      {
        "english": "Sunday",
        "tibetan": "གཟའ་ཉི་མ།",
        "phonetic": "Za Nyima",
        "meaning": "Day of the Sun (Nyima)."
      },
      {
        "english": "Monday",
        "tibetan": "གཟའ་ཟླ་བ།",
        "phonetic": "Za Dawa",
        "meaning": "Day of the Moon (Dawa)."
      },
      {
        "english": "Tuesday",
        "tibetan": "གཟའ་མིག་དམར།",
        "phonetic": "Za Mikmar",
        "meaning": "Day of Mars (Mikmar, \"Red Eye\")."
      },
      {
        "english": "Wednesday",
        "tibetan": "གཟའ་ལྷག་པ།",
        "phonetic": "Za Lhakpa",
        "meaning": "Day of Mercury (Lhakpa); auspicious birth-day of the 14th Dalai Lama."
      },
      {
        "english": "Thursday",
        "tibetan": "གཟའ་ཕུར་བུ།",
        "phonetic": "Za Purbu",
        "meaning": "Day of Jupiter (Purbu)."
      },
      {
        "english": "Friday",
        "tibetan": "གཟའ་པ་སངས།",
        "phonetic": "Za Pasang",
        "meaning": "Day of Venus (Pasang)."
      },
      {
        "english": "Saturday",
        "tibetan": "གཟའ་སྤེན་པ།",
        "phonetic": "Za Penpa",
        "meaning": "Day of Saturn (Penpa)."
      }
    ]
  },
  {
    "id": "eight-trigrams",
    "title": "Eight Trigrams (Parkha)",
    "tibetan": "སྤར་ཁ་བརྒྱད།",
    "phonetic": "Parkha Gyé",
    "category": "Time & Cosmos",
    "count": 8,
    "desc": "Eight elemental divination symbols used in traditional Tibetan elemental astrology (Jungtsi).",
    "related": [
      "nine-mewa",
      "five-astrological-elements",
      "ten-directions"
    ],
    "items": [
      {
        "english": "Li (Fire)",
        "tibetan": "ལི།",
        "phonetic": "Li",
        "meaning": "Element: Fire • Direction: South."
      },
      {
        "english": "Khön (Earth)",
        "tibetan": "ཁོན།",
        "phonetic": "Khön",
        "meaning": "Element: Earth • Direction: Southwest."
      },
      {
        "english": "Da (Iron)",
        "tibetan": "དྭ།",
        "phonetic": "Da",
        "meaning": "Element: Iron • Direction: West."
      },
      {
        "english": "Khen (Sky)",
        "tibetan": "ཁེན།",
        "phonetic": "Khen",
        "meaning": "Element: Sky / Iron • Direction: Northwest."
      },
      {
        "english": "Kham (Water)",
        "tibetan": "ཁམ།",
        "phonetic": "Kham",
        "meaning": "Element: Water • Direction: North."
      },
      {
        "english": "Gin (Mountain)",
        "tibetan": "གིན།",
        "phonetic": "Gin",
        "meaning": "Element: Mountain / Earth • Direction: Northeast."
      },
      {
        "english": "Zin (Wood)",
        "tibetan": "ཟིན།",
        "phonetic": "Zin",
        "meaning": "Element: Wood • Direction: East."
      },
      {
        "english": "Zön (Wind)",
        "tibetan": "ཟོན།",
        "phonetic": "Zön",
        "meaning": "Element: Wind / Wood • Direction: Southeast."
      }
    ]
  },
  {
    "id": "nine-mewa",
    "title": "Nine Magic Square Numbers (Mewa)",
    "tibetan": "སྨེ་བ་དགུ",
    "phonetic": "Mewa Gu",
    "category": "Time & Cosmos",
    "count": 9,
    "desc": "Nine colored birth-year numbers rotating in a 9-year cycle in Tibetan elemental astrology.",
    "related": [
      "eight-trigrams",
      "rabjung-cycle",
      "twelve-animal-signs"
    ],
    "items": [
      {
        "english": "One White",
        "tibetan": "གཅིག་དཀར།",
        "phonetic": "Chik Kar",
        "meaning": "Color: White • Element: Iron."
      },
      {
        "english": "Two Black",
        "tibetan": "གཉིས་ནག",
        "phonetic": "Nyi Nak",
        "meaning": "Color: Black • Element: Water."
      },
      {
        "english": "Three Blue",
        "tibetan": "གསུམ་མཐིང་།",
        "phonetic": "Sum Ting",
        "meaning": "Color: Dark Blue • Element: Water."
      },
      {
        "english": "Four Green",
        "tibetan": "བཞི་ལྗང་།",
        "phonetic": "Zhi Jang",
        "meaning": "Color: Green • Element: Wood."
      },
      {
        "english": "Five Yellow",
        "tibetan": "ལྔ་སེར།",
        "phonetic": "Nga Ser",
        "meaning": "Color: Yellow • Element: Earth."
      },
      {
        "english": "Six White",
        "tibetan": "དྲུག་དཀར།",
        "phonetic": "Druk Kar",
        "meaning": "Color: White • Element: Iron."
      },
      {
        "english": "Seven Red",
        "tibetan": "བདུན་དམར།",
        "phonetic": "Dün Mar",
        "meaning": "Color: Red • Element: Fire."
      },
      {
        "english": "Eight White",
        "tibetan": "བརྒྱད་དཀར།",
        "phonetic": "Gyé Kar",
        "meaning": "Color: White • Element: Iron."
      },
      {
        "english": "Nine Red",
        "tibetan": "དགུ་དམར།",
        "phonetic": "Gu Mar",
        "meaning": "Color: Red • Element: Fire."
      }
    ]
  },
  {
    "id": "ten-directions",
    "title": "Ten Directions",
    "tibetan": "ཕྱོགས་བཅུ།",
    "phonetic": "Chok Chu",
    "category": "Time & Cosmos",
    "count": 10,
    "desc": "All ten spatial directions invoked in Buddhist prayers—four cardinal, four intermediate, above, and below.",
    "related": [
      "four-cardinal-directions",
      "eight-trigrams",
      "four-heavenly-kings"
    ],
    "items": [
      {
        "english": "East",
        "tibetan": "ཤར།",
        "phonetic": "Shar",
        "meaning": "Primary cardinal direction."
      },
      {
        "english": "Southeast",
        "tibetan": "ཤར་ལྷོ།",
        "phonetic": "Sharlho",
        "meaning": "Intermediate direction between East and South."
      },
      {
        "english": "South",
        "tibetan": "ལྷོ།",
        "phonetic": "Lho",
        "meaning": "Primary cardinal direction."
      },
      {
        "english": "Southwest",
        "tibetan": "ལྷོ་ནུབ།",
        "phonetic": "Lhonub",
        "meaning": "Intermediate direction between South and West."
      },
      {
        "english": "West",
        "tibetan": "ནུབ།",
        "phonetic": "Nub",
        "meaning": "Primary cardinal direction."
      },
      {
        "english": "Northwest",
        "tibetan": "ནུབ་བྱང་།",
        "phonetic": "Nubjang",
        "meaning": "Intermediate direction between West and North."
      },
      {
        "english": "North",
        "tibetan": "བྱང་།",
        "phonetic": "Jang",
        "meaning": "Primary cardinal direction."
      },
      {
        "english": "Northeast",
        "tibetan": "བྱང་ཤར།",
        "phonetic": "Jangshar",
        "meaning": "Intermediate direction between North and East."
      },
      {
        "english": "Above (Zenith)",
        "tibetan": "སྟེང་།",
        "phonetic": "Teng",
        "meaning": "Upward direction toward the sky."
      },
      {
        "english": "Below (Nadir)",
        "tibetan": "འོག",
        "phonetic": "Ok",
        "meaning": "Downward direction toward the earth."
      }
    ]
  },
  {
    "id": "twelve-months",
    "title": "Twelve Months",
    "tibetan": "ཟླ་བ་བཅུ་གཉིས།",
    "phonetic": "Dawa Chunyi",
    "category": "Time & Cosmos",
    "count": 12,
    "desc": "The twelve lunar months of the Tibetan calendar anchoring seasonal festivals like Losar and Saga Dawa.",
    "related": [
      "four-festivals",
      "four-seasons",
      "seven-days"
    ],
    "items": [
      {
        "english": "First Month",
        "tibetan": "ཟླ་བ་དང་པོ།",
        "phonetic": "Dawa Dangpo",
        "meaning": "Opens with Losar (Tibetan New Year) and the Monlam Prayer Festival."
      },
      {
        "english": "Second Month",
        "tibetan": "ཟླ་བ་གཉིས་པ།",
        "phonetic": "Dawa Nyipa",
        "meaning": "Early spring; transition into the planting season."
      },
      {
        "english": "Third Month",
        "tibetan": "ཟླ་བ་གསུམ་པ།",
        "phonetic": "Dawa Sumpa",
        "meaning": "Late spring; traditionally associated with Kalachakra teachings."
      },
      {
        "english": "Fourth Month",
        "tibetan": "ཟླ་བ་བཞི་པ།",
        "phonetic": "Dawa Zhipa",
        "meaning": "Saga Dawa, the holiest month celebrating the Buddha’s life milestones."
      },
      {
        "english": "Fifth Month",
        "tibetan": "ཟླ་བ་ལྔ་པ།",
        "phonetic": "Dawa Ngapa",
        "meaning": "Mid-summer; includes Dzamling Chisang (Universal Smoke Offering Day)."
      },
      {
        "english": "Sixth Month",
        "tibetan": "ཟླ་བ་དྲུག་པ།",
        "phonetic": "Dawa Drukpa",
        "meaning": "Hosts Chökhor Düchen, marking the Buddha’s first teaching."
      },
      {
        "english": "Seventh Month",
        "tibetan": "ཟླ་བ་བདུན་པ།",
        "phonetic": "Dawa Dünpa",
        "meaning": "Late summer; time of the Shotön (Yogurt Festival) and Tibetan opera."
      },
      {
        "english": "Eighth Month",
        "tibetan": "ཟླ་བ་བརྒྱད་པ།",
        "phonetic": "Dawa Gyépa",
        "meaning": "Early autumn; harvest season and the Bathing Festival (Chabzhuk)."
      },
      {
        "english": "Ninth Month",
        "tibetan": "ཟླ་བ་དགུ་པ།",
        "phonetic": "Dawa Gupa",
        "meaning": "Hosts Lhabab Düchen, celebrating the Buddha’s descent from heaven."
      },
      {
        "english": "Tenth Month",
        "tibetan": "ཟླ་བ་བཅུ་པ།",
        "phonetic": "Dawa Chupa",
        "meaning": "Early winter; includes Ganden Ngamchö (Butter Lamp Festival)."
      },
      {
        "english": "Eleventh Month",
        "tibetan": "ཟླ་བ་བཅུ་གཅིག་པ།",
        "phonetic": "Dawa Chuchikpa",
        "meaning": "Deep winter; includes the winter solstice (Nyindok)."
      },
      {
        "english": "Twelfth Month",
        "tibetan": "ཟླ་བ་བཅུ་གཉིས་པ།",
        "phonetic": "Dawa Chunyipa",
        "meaning": "Year-end cleansing rituals (Gutor) preparing for the New Year."
      }
    ]
  },
  {
    "id": "twelve-animal-signs",
    "title": "Twelve Animal Signs",
    "tibetan": "ལོ་རྟགས་བཅུ་གཉིས།",
    "phonetic": "Lotak Chunyi",
    "category": "Time & Cosmos",
    "count": 12,
    "desc": "The twelve-year animal cycle used across Tibet to mark birth years, character traits, and almanacs.",
    "related": [
      "rabjung-cycle",
      "five-astrological-elements",
      "nine-mewa"
    ],
    "items": [
      {
        "english": "Mouse",
        "tibetan": "བྱི་བ།",
        "phonetic": "Jiwa",
        "meaning": "Resourceful, quick-witted, and adaptable."
      },
      {
        "english": "Ox",
        "tibetan": "གླང་།",
        "phonetic": "Lang",
        "meaning": "Steady, patient, and dependable."
      },
      {
        "english": "Tiger",
        "tibetan": "སྟག",
        "phonetic": "Tak",
        "meaning": "Courageous, independent, and energetic."
      },
      {
        "english": "Rabbit",
        "tibetan": "ཡོས།",
        "phonetic": "Yö",
        "meaning": "Gentle, diplomatic, and perceptive."
      },
      {
        "english": "Dragon",
        "tibetan": "འབྲུག",
        "phonetic": "Druk",
        "meaning": "Charismatic, bold, and visionary."
      },
      {
        "english": "Snake",
        "tibetan": "སྦྲུལ།",
        "phonetic": "Drül",
        "meaning": "Intuitive, composed, and analytical."
      },
      {
        "english": "Horse",
        "tibetan": "རྟ།",
        "phonetic": "Ta",
        "meaning": "Spirited, freedom-loving, and enthusiastic."
      },
      {
        "english": "Sheep",
        "tibetan": "ལུག",
        "phonetic": "Luk",
        "meaning": "Kind-hearted, artistic, and harmonious."
      },
      {
        "english": "Monkey",
        "tibetan": "སྤྲེལ།",
        "phonetic": "Trel",
        "meaning": "Clever, curious, and playful."
      },
      {
        "english": "Bird",
        "tibetan": "བྱ།",
        "phonetic": "Ja",
        "meaning": "Observant, precise, and expressive."
      },
      {
        "english": "Dog",
        "tibetan": "ཁྱི།",
        "phonetic": "Khyi",
        "meaning": "Loyal, honest, and protective."
      },
      {
        "english": "Pig",
        "tibetan": "ཕག",
        "phonetic": "Pak",
        "meaning": "Generous, sincere, and warm-natured."
      }
    ]
  },
  {
    "id": "twenty-eight-mansions",
    "title": "Twenty-Eight Lunar Mansions",
    "tibetan": "རྒྱུ་སྐར་ཉེར་བརྒྱད།",
    "phonetic": "Gyukar Nyergyé",
    "category": "Time & Cosmos",
    "count": 28,
    "desc": "The twenty-eight star constellations tracked along the moon’s path in the Tibetan almanac (Lotho).",
    "related": [
      "seven-days",
      "twelve-months",
      "rabjung-cycle"
    ],
    "items": [
      {
        "english": "Ashvini",
        "tibetan": "ཐ་སྐར།",
        "phonetic": "Takar",
        "meaning": "1st lunar mansion; associated with swiftness and beginnings."
      },
      {
        "english": "Bharani",
        "tibetan": "བྲ་ཉེ།",
        "phonetic": "Dranyé",
        "meaning": "2nd lunar mansion."
      },
      {
        "english": "Krittika",
        "tibetan": "སྨིན་དྲུག",
        "phonetic": "Mindruk",
        "meaning": "3rd lunar mansion (the Pleiades)."
      },
      {
        "english": "Rohini",
        "tibetan": "སྣར་མ།",
        "phonetic": "Narma",
        "meaning": "4th lunar mansion; linked with growth and fertility."
      },
      {
        "english": "Mrigashirsha",
        "tibetan": "མགོ",
        "phonetic": "Go",
        "meaning": "5th lunar mansion."
      },
      {
        "english": "Ardra",
        "tibetan": "ལག",
        "phonetic": "Lak",
        "meaning": "6th lunar mansion."
      },
      {
        "english": "Punarvasu",
        "tibetan": "ནབས་སོ།",
        "phonetic": "Nabso",
        "meaning": "7th lunar mansion."
      },
      {
        "english": "Pushya",
        "tibetan": "རྒྱལ།",
        "phonetic": "Gyal",
        "meaning": "8th lunar mansion; considered highly auspicious."
      },
      {
        "english": "Ashlesha",
        "tibetan": "སྐག",
        "phonetic": "Kak",
        "meaning": "9th lunar mansion."
      },
      {
        "english": "Magha",
        "tibetan": "མཆུ།",
        "phonetic": "Chu",
        "meaning": "10th lunar mansion."
      },
      {
        "english": "Purva Phalguni",
        "tibetan": "གྲེ།",
        "phonetic": "Dré",
        "meaning": "11th lunar mansion."
      },
      {
        "english": "Uttara Phalguni",
        "tibetan": "དབོ།",
        "phonetic": "Wo",
        "meaning": "12th lunar mansion."
      },
      {
        "english": "Hasta",
        "tibetan": "མེ་བཞི།",
        "phonetic": "Mezhi",
        "meaning": "13th lunar mansion."
      },
      {
        "english": "Chitra",
        "tibetan": "ནག་པ།",
        "phonetic": "Nakpa",
        "meaning": "14th lunar mansion."
      },
      {
        "english": "Swati",
        "tibetan": "ས་རི།",
        "phonetic": "Sari",
        "meaning": "15th lunar mansion."
      },
      {
        "english": "Vishakha",
        "tibetan": "ས་ག",
        "phonetic": "Saga",
        "meaning": "16th lunar mansion; gives its name to Saga Dawa."
      },
      {
        "english": "Anuradha",
        "tibetan": "ལྷ་མཚམས།",
        "phonetic": "Lhatsam",
        "meaning": "17th lunar mansion."
      },
      {
        "english": "Jyeshtha",
        "tibetan": "སྣྲོན།",
        "phonetic": "Nön",
        "meaning": "18th lunar mansion."
      },
      {
        "english": "Mula",
        "tibetan": "སྣྲུབས།",
        "phonetic": "Nub",
        "meaning": "19th lunar mansion."
      },
      {
        "english": "Purva Ashadha",
        "tibetan": "ཆུ་སྟོད།",
        "phonetic": "Chutö",
        "meaning": "20th lunar mansion."
      },
      {
        "english": "Uttara Ashadha",
        "tibetan": "ཆུ་སྨད།",
        "phonetic": "Chumé",
        "meaning": "21st lunar mansion."
      },
      {
        "english": "Shravana",
        "tibetan": "གྲོ་བཞིན།",
        "phonetic": "Drozhin",
        "meaning": "22nd lunar mansion."
      },
      {
        "english": "Abhijit",
        "tibetan": "བྱི་བཞིན།",
        "phonetic": "Jizhin",
        "meaning": "23rd lunar mansion (the 28th intercalary mansion)."
      },
      {
        "english": "Dhanishta",
        "tibetan": "མོན་གྲེ།",
        "phonetic": "Möndré",
        "meaning": "24th lunar mansion."
      },
      {
        "english": "Shatabhisha",
        "tibetan": "མོན་གྲུ།",
        "phonetic": "Möndru",
        "meaning": "25th lunar mansion."
      },
      {
        "english": "Purva Bhadrapada",
        "tibetan": "ཁྲུམས་སྟོད།",
        "phonetic": "Trumtö",
        "meaning": "26th lunar mansion."
      },
      {
        "english": "Uttara Bhadrapada",
        "tibetan": "ཁྲུམས་སྨད།",
        "phonetic": "Trummé",
        "meaning": "27th lunar mansion."
      },
      {
        "english": "Revati",
        "tibetan": "ནམ་གྲུ།",
        "phonetic": "Namdru",
        "meaning": "28th lunar mansion; completes the lunar zodiac."
      }
    ]
  },
  {
    "id": "rabjung-cycle",
    "title": "Sixty-Year Cycle (Rabjung)",
    "tibetan": "རབ་བྱུང་ལོ་འཁོར་དྲུག་ཅུ།",
    "phonetic": "Rabjung",
    "category": "Time & Cosmos",
    "count": 60,
    "desc": "The 60-year Tibetan calendar cycle combining the 5 astrological elements (Male/Female) with the 12 animals. Includes an interactive birth-year calculator!",
    "related": [
      "twelve-animal-signs",
      "five-astrological-elements",
      "nine-mewa"
    ],
    "items": [
      {
        "english": "1. Fire-Female-Rabbit",
        "tibetan": "མེ་མོ་ཡོས།",
        "phonetic": "Me Mo Yö",
        "meaning": "1987 — Traditional opening year of the 17th Rabjung cycle."
      },
      {
        "english": "2. Earth-Male-Dragon",
        "tibetan": "ས་ཕོ་འབྲུག",
        "phonetic": "Sa Po Druk",
        "meaning": "1988 — Second year of the 17th Rabjung."
      },
      {
        "english": "3. Earth-Female-Snake",
        "tibetan": "ས་མོ་སྦྲུལ།",
        "phonetic": "Sa Mo Drül",
        "meaning": "1989 — Third year of the 17th Rabjung."
      },
      {
        "english": "4. Iron-Male-Horse",
        "tibetan": "ལྕགས་ཕོ་རྟ།",
        "phonetic": "Chak Po Ta",
        "meaning": "1990 — Fourth year of the 17th Rabjung."
      },
      {
        "english": "5. Iron-Female-Sheep",
        "tibetan": "ལྕགས་མོ་ལུག",
        "phonetic": "Chak Mo Luk",
        "meaning": "1991 — Fifth year of the 17th Rabjung."
      },
      {
        "english": "6. Water-Male-Monkey",
        "tibetan": "ཆུ་ཕོ་སྤྲེལ།",
        "phonetic": "Chu Po Trel",
        "meaning": "1992 — Sixth year of the 17th Rabjung."
      },
      {
        "english": "7. Water-Female-Bird",
        "tibetan": "ཆུ་མོ་བྱ།",
        "phonetic": "Chu Mo Ja",
        "meaning": "1993 — Seventh year of the 17th Rabjung."
      },
      {
        "english": "8. Wood-Male-Dog",
        "tibetan": "ཤིང་ཕོ་ཁྱི།",
        "phonetic": "Shing Po Khyi",
        "meaning": "1994 — Eighth year of the 17th Rabjung."
      },
      {
        "english": "9. Wood-Female-Pig",
        "tibetan": "ཤིང་མོ་ཕག",
        "phonetic": "Shing Mo Pak",
        "meaning": "1995 — Ninth year of the 17th Rabjung."
      },
      {
        "english": "10. Fire-Male-Mouse",
        "tibetan": "མེ་ཕོ་བྱི་བ།",
        "phonetic": "Me Po Jiwa",
        "meaning": "1996 — Pattern continues through all 60 combinations to 2046."
      }
    ]
  },
  {
    "id": "three-dharma-kings",
    "title": "Three Dharma Kings",
    "tibetan": "ཆོས་རྒྱལ་མེས་དབོན་རྣམ་གསུམ།",
    "phonetic": "Chögyal Nam Sum",
    "category": "Lineage & Figures",
    "count": 3,
    "desc": "The three great emperors of the Tibetan Empire who established the Tibetan script and Buddhism.",
    "related": [
      "four-major-schools",
      "eight-guru-rinpoche",
      "three-provinces"
    ],
    "items": [
      {
        "english": "Songtsen Gampo",
        "tibetan": "སྲོང་བཙན་སྒམ་པོ།",
        "phonetic": "Songtsen Gampo",
        "meaning": "7th-century king who unified Tibet, commissioned the Tibetan script, and built the Jokhang."
      },
      {
        "english": "Trisong Detsen",
        "tibetan": "ཁྲི་སྲོང་ལྡེ་བཙན།",
        "phonetic": "Trisong Detsen",
        "meaning": "8th-century king who invited Guru Rinpoche and founded Samye Monastery."
      },
      {
        "english": "Tri Ralpachen",
        "tibetan": "ཁྲི་རལ་པ་ཅན།",
        "phonetic": "Tri Ralpachen",
        "meaning": "9th-century king who standardized Tibetan Buddhist translation terminology."
      }
    ]
  },
  {
    "id": "three-protectors",
    "title": "Three Protectors (Rik Sum Gönpo)",
    "tibetan": "རིགས་གསུམ་མགོན་པོ།",
    "phonetic": "Rik Sum Gönpo",
    "category": "Lineage & Figures",
    "count": 3,
    "desc": "The triad of great Bodhisattvas embodying the compassion, wisdom, and power of all Buddhas.",
    "related": [
      "eight-great-bodhisattvas",
      "three-longevity-deities",
      "three-jewels"
    ],
    "items": [
      {
        "english": "Avalokiteshvara",
        "tibetan": "སྤྱན་རས་གཟིགས།",
        "phonetic": "Chenrezig",
        "meaning": "Bodhisattva of universal compassion; patron deity of Tibet."
      },
      {
        "english": "Manjushri",
        "tibetan": "འཇམ་དཔལ་དབྱངས།",
        "phonetic": "Jampalyang",
        "meaning": "Bodhisattva of transcendent wisdom, depicted holding a flaming sword."
      },
      {
        "english": "Vajrapani",
        "tibetan": "ཕྱག་ན་རྡོ་རྗེ།",
        "phonetic": "Chakna Dorje",
        "meaning": "Bodhisattva of spiritual power and protection, wielding a vajra."
      }
    ]
  },
  {
    "id": "three-longevity-deities",
    "title": "Three Longevity Deities",
    "tibetan": "ཚེ་ལྷ་རྣམ་གསུམ།",
    "phonetic": "Tselha Nam Sum",
    "category": "Lineage & Figures",
    "count": 3,
    "desc": "Three radiant deities invoked together for health, vitality, and long life.",
    "related": [
      "six-longevity-symbols",
      "twenty-one-taras",
      "three-protectors"
    ],
    "items": [
      {
        "english": "Amitayus",
        "tibetan": "ཚེ་དཔག་མེད།",
        "phonetic": "Tsepakmé",
        "meaning": "Red Buddha of Boundless Life, holding a vase of longevity nectar."
      },
      {
        "english": "White Tara",
        "tibetan": "སྒྲོལ་དཀར།",
        "phonetic": "Drölkar",
        "meaning": "Seven-eyed bodhisattva of swift compassion, healing, and long life."
      },
      {
        "english": "Ushnishavijaya",
        "tibetan": "རྣམ་རྒྱལ་མ།",
        "phonetic": "Namgyalma",
        "meaning": "Three-faced, eight-armed goddess associated with purification and vitality."
      }
    ]
  },
  {
    "id": "four-major-schools",
    "title": "Four Major Schools",
    "tibetan": "ཆོས་བརྒྱུད་ཆེན་པོ་བཞི།",
    "phonetic": "Chögyü Chenpo Zhi",
    "category": "Lineage & Figures",
    "count": 4,
    "desc": "The four principal traditions of Tibetan Buddhism, sharing the same root teachings with distinct emphases.",
    "related": [
      "eight-practice-lineages",
      "three-dharma-kings",
      "three-jewels"
    ],
    "items": [
      {
        "english": "Nyingma",
        "tibetan": "རྙིང་མ།",
        "phonetic": "Nyingma",
        "meaning": "The \"Ancient\" school, tracing its lineage to Guru Rinpoche and Dzogchen."
      },
      {
        "english": "Kagyu",
        "tibetan": "བཀའ་བརྒྱུད།",
        "phonetic": "Kagyu",
        "meaning": "The \"Oral Lineage,\" known for Mahamudra and yogis like Milarepa."
      },
      {
        "english": "Sakya",
        "tibetan": "ས་སྐྱ།",
        "phonetic": "Sakya",
        "meaning": "Founded by the Khön family, renowned for scholarship and the Lamdré path."
      },
      {
        "english": "Gelug",
        "tibetan": "དགེ་ལུགས།",
        "phonetic": "Gelug",
        "meaning": "Founded by Je Tsongkhapa, emphasizing monastic discipline, debate, and Lamrim."
      }
    ]
  },
  {
    "id": "four-heavenly-kings",
    "title": "Four Heavenly Kings",
    "tibetan": "རྒྱལ་ཆེན་བཞི།",
    "phonetic": "Gyalchen Zhi",
    "category": "Lineage & Figures",
    "count": 4,
    "desc": "The four guardian kings of the cardinal directions painted at the entrance of Tibetan monasteries.",
    "related": [
      "four-cardinal-directions",
      "ten-directions",
      "eight-great-bodhisattvas"
    ],
    "items": [
      {
        "english": "Dhritarashtra",
        "tibetan": "ཡུལ་འཁོར་སྲུང་།",
        "phonetic": "Yülkhor Sung",
        "meaning": "White guardian of the East, holding a lute (piwang)."
      },
      {
        "english": "Virudhaka",
        "tibetan": "འཕགས་སྐྱེས་པོ།",
        "phonetic": "Pakkyépo",
        "meaning": "Blue guardian of the South, wielding a sword."
      },
      {
        "english": "Virupaksha",
        "tibetan": "སྤྱན་མི་བཟང་།",
        "phonetic": "Chenmizang",
        "meaning": "Red guardian of the West, holding a stupa and a serpent."
      },
      {
        "english": "Vaishravana",
        "tibetan": "རྣམ་ཐོས་སྲས།",
        "phonetic": "Namtösé",
        "meaning": "Yellow guardian of the North, holding a victory banner and jewel-spitting mongoose."
      }
    ]
  },
  {
    "id": "six-ornaments",
    "title": "Six Ornaments & Two Supreme Ones",
    "tibetan": "རྒྱན་དྲུག་མཆོག་གཉིས།",
    "phonetic": "Gyen Druk Chok Nyi",
    "category": "Lineage & Figures",
    "count": 8,
    "desc": "The eight towering Indian Buddhist scholars whose treatises form the core curriculum of Tibetan monasteries.",
    "related": [
      "two-truths",
      "five-major-sciences"
    ],
    "items": [
      {
        "english": "Nagarjuna",
        "tibetan": "ཀླུ་སྒྲུབ།",
        "phonetic": "Ludrub",
        "meaning": "Ornament: Founder of the Madhyamaka (Middle Way) school."
      },
      {
        "english": "Aryadeva",
        "tibetan": "འཕགས་པ་ལྷ།",
        "phonetic": "Pakpa Lha",
        "meaning": "Ornament: Nagarjuna’s foremost disciple; master of Madhyamaka logic."
      },
      {
        "english": "Asanga",
        "tibetan": "ཐོགས་མེད།",
        "phonetic": "Tokmé",
        "meaning": "Ornament: Founder of the Chittamatra (Mind-Only) school."
      },
      {
        "english": "Vasubandhu",
        "tibetan": "དབྱིག་གཉེན།",
        "phonetic": "Yiknyen",
        "meaning": "Ornament: Asanga’s brother; author of the Abhidharmakosha."
      },
      {
        "english": "Dignaga",
        "tibetan": "ཕྱོགས་གླང་།",
        "phonetic": "Choklang",
        "meaning": "Ornament: Pioneer of Buddhist logic and epistemology (Pramana)."
      },
      {
        "english": "Dharmakirti",
        "tibetan": "ཆོས་གྲགས།",
        "phonetic": "Chödrak",
        "meaning": "Ornament: Expanded Buddhist logic into the basis of monastic debate."
      },
      {
        "english": "Gunaprabha",
        "tibetan": "ཡོན་ཏན་འོད།",
        "phonetic": "Yönten Ö",
        "meaning": "Supreme One: Master of Vinaya (monastic ethics) and author of the Vinayasutra."
      },
      {
        "english": "Shakyaprabha",
        "tibetan": "ཤཱཀྱ་འོད།",
        "phonetic": "Shakya Ö",
        "meaning": "Supreme One: Renowned Vinaya scholar who preserved monastic discipline."
      }
    ]
  },
  {
    "id": "eight-great-bodhisattvas",
    "title": "Eight Great Bodhisattvas",
    "tibetan": "ཉེ་བའི་སྲས་ཆེན་བརྒྱད།",
    "phonetic": "Nyewé Séchen Gyé",
    "category": "Lineage & Figures",
    "count": 8,
    "desc": "The eight close spiritual sons of Shakyamuni Buddha who appear throughout Mahayana sutras and art.",
    "related": [
      "three-protectors",
      "six-perfections",
      "sixteen-arhats"
    ],
    "items": [
      {
        "english": "Avalokiteshvara",
        "tibetan": "སྤྱན་རས་གཟིགས།",
        "phonetic": "Chenrezig",
        "meaning": "Embodiment of universal compassion."
      },
      {
        "english": "Manjushri",
        "tibetan": "འཇམ་དཔལ་དབྱངས།",
        "phonetic": "Jampalyang",
        "meaning": "Embodiment of transcendent wisdom."
      },
      {
        "english": "Vajrapani",
        "tibetan": "ཕྱག་ན་རྡོ་རྗེ།",
        "phonetic": "Chakna Dorje",
        "meaning": "Embodiment of enlightened power and strength."
      },
      {
        "english": "Maitreya",
        "tibetan": "བྱམས་པ།",
        "phonetic": "Jampa",
        "meaning": "Bodhisattva of loving-kindness and the future Buddha."
      },
      {
        "english": "Kshitigarbha",
        "tibetan": "ས་ཡི་སྙིང་པོ།",
        "phonetic": "Sayi Nyingpo",
        "meaning": "“Earth Essence,” vowed to aid beings in the deepest realms of suffering."
      },
      {
        "english": "Akashagarbha",
        "tibetan": "ནམ་མཁའི་སྙིང་པོ།",
        "phonetic": "Namkhé Nyingpo",
        "meaning": "“Space Essence,” associated with boundless generosity and purification."
      },
      {
        "english": "Sarvanivaranavishkambhin",
        "tibetan": "སྒྲིབ་པ་རྣམ་སེལ།",
        "phonetic": "Drippa Namsel",
        "meaning": "“Remover of All Obstacles,” clearing inner and outer hindrances."
      },
      {
        "english": "Samantabhadra",
        "tibetan": "ཀུན་ཏུ་བཟང་པོ།",
        "phonetic": "Kuntuzangpo",
        "meaning": "“All-Good,” famed for vast offerings and bodhisattva aspirations."
      }
    ]
  },
  {
    "id": "eight-guru-rinpoche",
    "title": "Eight Manifestations of Guru Rinpoche",
    "tibetan": "གུ་རུ་མཚན་བརྒྱད།",
    "phonetic": "Guru Tsen Gyé",
    "category": "Lineage & Figures",
    "count": 8,
    "desc": "Eight distinct forms of Padmasambhava representing key phases of his enlightened activity.",
    "related": [
      "three-dharma-kings",
      "four-major-schools",
      "eight-practice-lineages"
    ],
    "items": [
      {
        "english": "Guru Tsokye Dorje",
        "tibetan": "གུ་རུ་མཚོ་སྐྱེས་རྡོ་རྗེ།",
        "phonetic": "Tsokye Dorje",
        "meaning": "“Lake-Born Vajra,” representing his miraculous birth on a lotus."
      },
      {
        "english": "Guru Shakya Senge",
        "tibetan": "གུ་རུ་ཤཱཀྱ་སེང་གེ",
        "phonetic": "Shakya Sengé",
        "meaning": "“Lion of the Shakyas,” representing monastic ordination and sutra study."
      },
      {
        "english": "Guru Nyima Özer",
        "tibetan": "གུ་རུ་ཉི་མ་འོད་ཟེར།",
        "phonetic": "Nyima Özer",
        "meaning": "“Rays of the Sun,” yogi who illuminated charnel grounds with wisdom."
      },
      {
        "english": "Guru Padmasambhava",
        "tibetan": "གུ་རུ་པདྨ་སཾ་བྷ་ཝ།",
        "phonetic": "Padmasambhava",
        "meaning": "“Lotus-Born,” peaceful master teaching the Dharma in Zahor and Tibet."
      },
      {
        "english": "Guru Loden Chokse",
        "tibetan": "གུ་རུ་བློ་ལྡན་མཆོག་སྲེད།",
        "phonetic": "Loden Chokse",
        "meaning": "“Wise Seeker of the Supreme,” gathering knowledge from all masters."
      },
      {
        "english": "Guru Pema Gyalpo",
        "tibetan": "གུ་རུ་པདྨ་རྒྱལ་པོ།",
        "phonetic": "Pema Gyalpo",
        "meaning": "“Lotus King,” ruling Oddiyana with spiritual and temporal harmony."
      },
      {
        "english": "Guru Senge Dradrok",
        "tibetan": "གུ་རུ་སེང་གེ་སྒྲ་སྒྲོག",
        "phonetic": "Sengé Dradrok",
        "meaning": "“Lion’s Roar,” wrathful form who defeated rival debaters in Bodhgaya."
      },
      {
        "english": "Guru Dorje Drolö",
        "tibetan": "གུ་རུ་རྡོ་རྗེ་གྲོ་ལོད།",
        "phonetic": "Dorje Drolö",
        "meaning": "“Wild Wrathful Vajra,” riding a tigress to tame obstacles and hide terma."
      }
    ]
  },
  {
    "id": "eight-practice-lineages",
    "title": "Eight Practice Lineages of Tibet",
    "tibetan": "སྒྲུབ་བརྒྱུད་ཤིང་རྟ་བརྒྱད།",
    "phonetic": "Drubgyü Shingta Gyé",
    "category": "Lineage & Figures",
    "count": 8,
    "desc": "The eight historical contemplative transmission lineages brought from India to Tibet.",
    "related": [
      "four-major-schools",
      "eight-guru-rinpoche"
    ],
    "items": [
      {
        "english": "Nyingma",
        "tibetan": "རྙིང་མ།",
        "phonetic": "Nyingma",
        "meaning": "Ancient Translation school; Dzogchen (Great Perfection)."
      },
      {
        "english": "Kadam",
        "tibetan": "བཀའ་གདམས།",
        "phonetic": "Kadam",
        "meaning": "Founded by Atisha; Lamrim (Stages of the Path) and Lojong (Mind Training)."
      },
      {
        "english": "Lamdré (Sakya)",
        "tibetan": "ལམ་འབྲས།",
        "phonetic": "Lamdré",
        "meaning": "“Path and Its Fruit,” transmitted from Virupa through the Sakya masters."
      },
      {
        "english": "Marpa Kagyu",
        "tibetan": "མར་པ་བཀའ་བརྒྱུད།",
        "phonetic": "Marpa Kagyu",
        "meaning": "Mahamudra and the Six Yogas of Naropa."
      },
      {
        "english": "Shangpa Kagyu",
        "tibetan": "ཤངས་པ་བཀའ་བརྒྱུད།",
        "phonetic": "Shangpa Kagyu",
        "meaning": "Founded by Khyungpo Naljor; teachings of Niguma and Sukhasiddhi."
      },
      {
        "english": "Zhijé & Chö",
        "tibetan": "ཞི་བྱེད་དང་གཅོད།",
        "phonetic": "Zhijé dang Chö",
        "meaning": "“Pacification of Suffering” (Padampa Sangye) and “Cutting Through” (Machig Labdrön)."
      },
      {
        "english": "Jordruk (Jonang)",
        "tibetan": "སྦྱོར་དྲུག",
        "phonetic": "Jordruk",
        "meaning": "Six-Branch Yoga of the Kalachakra Tantra."
      },
      {
        "english": "Orgyen Nyendrub",
        "tibetan": "ཨོ་རྒྱན་བསྙེན་སྒྲུབ།",
        "phonetic": "Orgyen Nyendrub",
        "meaning": "Approach and Accomplishment of the Three Vajras, founded by Orgyenpa."
      }
    ]
  },
  {
    "id": "twelve-deeds",
    "title": "Twelve Deeds of the Buddha",
    "tibetan": "མཛད་པ་བཅུ་གཉིས།",
    "phonetic": "Dzepa Chunyi",
    "category": "Lineage & Figures",
    "count": 12,
    "desc": "The twelve classical milestones of Shakyamuni Buddha’s life from descent from Tushita to Parinirvana.",
    "related": [
      "eight-great-stupas",
      "four-festivals",
      "thirty-two-marks"
    ],
    "items": [
      {
        "english": "Descent from Tushita",
        "tibetan": "དགའ་ལྡན་ནས་འཕོ་བ།",
        "phonetic": "Ganden né Powa",
        "meaning": "Leaving Tushita heaven to be reborn in the human realm."
      },
      {
        "english": "Entering the Womb",
        "tibetan": "ལྷུམས་སུ་ཞུགས་པ།",
        "phonetic": "Lhum su Zhukpa",
        "meaning": "Entering Queen Maya’s womb in the form of a white elephant."
      },
      {
        "english": "Birth",
        "tibetan": "སྐུ་བལྟམས་པ།",
        "phonetic": "Kutampa",
        "meaning": "Being born in the gardens of Lumbini."
      },
      {
        "english": "Mastering Arts & Skills",
        "tibetan": "བཟོ་དང་རིག་པའི་གནས་ལ་མཁས་པ།",
        "phonetic": "Zo dang Rikpé Né",
        "meaning": "Excelling in scholarship, athletics, and royal arts as Prince Siddhartha."
      },
      {
        "english": "Palace Life",
        "tibetan": "བཙུན་མོའི་འཁོར་དུ་རོལ་བ།",
        "phonetic": "Tsünmö Kordu Rölwa",
        "meaning": "Living in luxury before encountering aging, sickness, and death."
      },
      {
        "english": "Renunciation",
        "tibetan": "ངེས་པར་འབྱུང་བ།",
        "phonetic": "Ngepar Jungwa",
        "meaning": "Leaving the palace to seek the end of suffering."
      },
      {
        "english": "Six Years of Austerity",
        "tibetan": "དཀའ་བ་སྤྱད་པ།",
        "phonetic": "Kawa Chepa",
        "meaning": "Practicing intense asceticism by the Nairanjana River."
      },
      {
        "english": "Going to the Bodhi Tree",
        "tibetan": "བྱང་ཆུབ་སྙིང་པོར་གཤེགས་པ།",
        "phonetic": "Jangchub Nyingpor Shekpa",
        "meaning": "Taking his seat beneath the Bodhi tree in Bodhgaya."
      },
      {
        "english": "Defeating Mara",
        "tibetan": "བདུད་བཏུལ་བ།",
        "phonetic": "Dü Tulwa",
        "meaning": "Overcoming Mara’s armies of fear, desire, and distraction."
      },
      {
        "english": "Attaining Enlightenment",
        "tibetan": "མངོན་པར་རྫོགས་པར་སངས་རྒྱས་པ།",
        "phonetic": "Ngönpar Dzokpar Sangyépa",
        "meaning": "Awakening fully at dawn as Shakyamuni Buddha."
      },
      {
        "english": "Turning the Dharma Wheel",
        "tibetan": "ཆོས་ཀྱི་འཁོར་ལོ་བསྐོར་བ།",
        "phonetic": "Chökyi Khorlo Korwa",
        "meaning": "Teaching the Four Noble Truths in Sarnath and throughout India."
      },
      {
        "english": "Passing into Parinirvana",
        "tibetan": "མྱ་ངན་ལས་འདས་པ།",
        "phonetic": "Nyangdé",
        "meaning": "Demonstrating impermanence by passing away in Kushinagar."
      }
    ]
  },
  {
    "id": "sixteen-arhats",
    "title": "Sixteen Arhats",
    "tibetan": "གནས་བརྟན་བཅུ་དྲུག",
    "phonetic": "Neten Chudruk",
    "category": "Lineage & Figures",
    "count": 16,
    "desc": "Sixteen realized elders entrusted by Shakyamuni Buddha with safeguarding the Dharma in the world.",
    "related": [
      "eight-great-bodhisattvas",
      "twelve-deeds",
      "three-jewels"
    ],
    "items": [
      {
        "english": "Angaja",
        "tibetan": "ཡན་ལག་འབྱུང་།",
        "phonetic": "Yenlak Jung",
        "meaning": "Resides on Mount Kailash; holds an incense burner and fly-whisk."
      },
      {
        "english": "Ajita",
        "tibetan": "མ་ཕམ་པ།",
        "phonetic": "Mapampa",
        "meaning": "Resides on Mount Rishi; hands in meditation gesture."
      },
      {
        "english": "Vanavasin",
        "tibetan": "ནགས་ན་གནས།",
        "phonetic": "Nakna Né",
        "meaning": "Resides in Saptaparna Cave; holds a fly-whisk."
      },
      {
        "english": "Kalika",
        "tibetan": "དུས་ལྡན།",
        "phonetic": "Düden",
        "meaning": "Resides in Tamradvipa; holds golden earrings."
      },
      {
        "english": "Vajriputra",
        "tibetan": "རྡོ་རྗེ་མོའི་བུ།",
        "phonetic": "Dorjemö Bu",
        "meaning": "Resides in Simhaladvipa; holds a fly-whisk."
      },
      {
        "english": "Bhadra",
        "tibetan": "བཟང་པོ།",
        "phonetic": "Zangpo",
        "meaning": "Resides in Yamunadvipa; hands in teaching and meditation gestures."
      },
      {
        "english": "Kanakavatsa",
        "tibetan": "གསེར་བེའུ།",
        "phonetic": "Serbe’u",
        "meaning": "Resides in Kashmir; holds a jeweled lasso."
      },
      {
        "english": "Kanakabharadvaja",
        "tibetan": "བྷ་ར་དྷྭ་ཛ་གསེར་ཅན།",
        "phonetic": "Serchen",
        "meaning": "Resides in Western Godaniya; hands in meditative equipoise."
      },
      {
        "english": "Bakula",
        "tibetan": "བ་ཀུ་ལ།",
        "phonetic": "Bakula",
        "meaning": "Resides in Northern Uttarakuru; holds a jewel-spitting mongoose."
      },
      {
        "english": "Rahula",
        "tibetan": "སྒྲ་གཅན་འཛིན།",
        "phonetic": "Drachen Dzin",
        "meaning": "Resides in Priyangudvipa; holds a golden crown."
      },
      {
        "english": "Chudapanthaka",
        "tibetan": "ལམ་ཕྲན་བསྟན།",
        "phonetic": "Lamten",
        "meaning": "Resides on Vulture Peak; famed for attaining awakening through simplicity."
      },
      {
        "english": "Pindolabharadvaja",
        "tibetan": "བསོད་སྙོམས་ལེན།",
        "phonetic": "Sönyom Len",
        "meaning": "Resides in Eastern Videha; holds a scripture and alms bowl."
      },
      {
        "english": "Panthaka",
        "tibetan": "ལམ་བསྟན།",
        "phonetic": "Lamten",
        "meaning": "Resides in the Heaven of the Thirty-Three; holds a Dharma text."
      },
      {
        "english": "Nagasena",
        "tibetan": "ཀླུའི་སྡེ།",
        "phonetic": "Lü Dé",
        "meaning": "Resides on Mount Urumunda; holds a vase and mendicant staff."
      },
      {
        "english": "Gopaka",
        "tibetan": "སྦེད་བྱེད།",
        "phonetic": "Bejé",
        "meaning": "Resides on Mount Bihula; holds a scripture with both hands."
      },
      {
        "english": "Abheda",
        "tibetan": "མི་ཕྱེད་པ།",
        "phonetic": "Michépa",
        "meaning": "Resides in the Himalayas; holds an enlightenment stupa."
      }
    ]
  },
  {
    "id": "twenty-one-taras",
    "title": "Twenty-One Taras",
    "tibetan": "སྒྲོལ་མ་ཉེར་གཅིག",
    "phonetic": "Drölma Nyerchik",
    "category": "Lineage & Figures",
    "count": 21,
    "desc": "The twenty-one emanations of Arya Tara praised in Tibet’s most widely recited devotional prayer.",
    "related": [
      "three-longevity-deities",
      "sixteen-offering-goddesses",
      "three-protectors"
    ],
    "items": [
      {
        "english": "Swift & Heroic Tara",
        "tibetan": "མྱུར་མ་དཔའ་མོ།",
        "phonetic": "Nyurma Pamo",
        "meaning": "Red; swiftly rescues beings from fear and danger."
      },
      {
        "english": "White as Autumn Moon",
        "tibetan": "དཀར་མོ་ཟླ་མདངས།",
        "phonetic": "Karmo Dadang",
        "meaning": "White; pacifies illness and negative influences."
      },
      {
        "english": "Golden-Colored Tara",
        "tibetan": "གསེར་མདོག་ཅན།",
        "phonetic": "Serdokchen",
        "meaning": "Gold; increases merit, lifespan, and abundance."
      },
      {
        "english": "Crown Victorious",
        "tibetan": "གཙུག་ཏོར་རྣམ་རྒྱལ།",
        "phonetic": "Tsuktor Namgyal",
        "meaning": "Yellow; grants longevity and spiritual victory."
      },
      {
        "english": "Proclaiming Hung",
        "tibetan": "ཧཱུྃ་སྒྲ་སྒྲོགས་མ།",
        "phonetic": "Hung Dra Drokma",
        "meaning": "Orange-red; magnetizes positive conditions."
      },
      {
        "english": "Victor over Three Worlds",
        "tibetan": "འཇིག་རྟེན་གསུམ་རྒྱལ།",
        "phonetic": "Jikten Sumgyal",
        "meaning": "Red-black; subdues disruptive forces."
      },
      {
        "english": "Crusher of Adversaries",
        "tibetan": "གཞན་འཇོམས་མ།",
        "phonetic": "Zhen Jomma",
        "meaning": "Black; averts harmful intentions and curses."
      },
      {
        "english": "Destroyer of Maras",
        "tibetan": "བདུད་དགྲ་འཇོམས་མ།",
        "phonetic": "Dü Dra Jomma",
        "meaning": "Red-black; overcomes inner and outer obstacles."
      },
      {
        "english": "Protector of Three Jewels",
        "tibetan": "དཀོན་མཆོག་གསུམ་མཚོན།",
        "phonetic": "Könchok Sumtsön",
        "meaning": "White; safeguards against all fears."
      },
      {
        "english": "Subduer of Obstacles",
        "tibetan": "འཇིག་རྟེན་དབང་སྡུད།",
        "phonetic": "Jikten Wangdü",
        "meaning": "Red; brings harmony and clears hindrances."
      },
      {
        "english": "Dispeller of Poverty",
        "tibetan": "ཕོངས་པ་སེལ་མ།",
        "phonetic": "Pongpa Selma",
        "meaning": "Saffron; alleviates material and spiritual poverty."
      },
      {
        "english": "Auspicious Brilliance",
        "tibetan": "བཀྲ་ཤིས་སྣང་བ།",
        "phonetic": "Tashi Nangwa",
        "meaning": "Gold; brings good fortune and auspiciousness."
      },
      {
        "english": "Blazing Fire Tara",
        "tibetan": "ཡོངས་སུ་སྨིན་མཛད།",
        "phonetic": "Yongsu Mindzé",
        "meaning": "Red; protects against elemental disasters."
      },
      {
        "english": "Wrathful Frowning Tara",
        "tibetan": "ཁྲོ་གཉེར་གཡོ་བ།",
        "phonetic": "Tronyer Yowa",
        "meaning": "Dark blue; destroys deep-rooted obstacles."
      },
      {
        "english": "Great Peaceful Tara",
        "tibetan": "ཞི་བ་ཆེན་མོ།",
        "phonetic": "Zhiwa Chenmo",
        "meaning": "White; purifies negativities and brings peace."
      },
      {
        "english": "Liberator from Attachment",
        "tibetan": "རིག་པ་ཧཱུྃ་སྒྲོལ།",
        "phonetic": "Rikpa Hungdröl",
        "meaning": "Red; increases wisdom and clears confusion."
      },
      {
        "english": "Shaker of Three Realms",
        "tibetan": "དཔག་མེད་གནོན་མ།",
        "phonetic": "Pakmé Nönma",
        "meaning": "Saffron; pacifies conflicts and hostility."
      },
      {
        "english": "Dispeller of Poison",
        "tibetan": "དུག་སེལ་མ།",
        "phonetic": "Duk Selma",
        "meaning": "White; neutralizes physical and mental poisons."
      },
      {
        "english": "Dispeller of Suffering",
        "tibetan": "སྡུག་བསྔལ་སེལ་མ།",
        "phonetic": "Dukngal Selma",
        "meaning": "White; relieves distress, disputes, and bad dreams."
      },
      {
        "english": "Dispeller of Epidemics",
        "tibetan": "རིམས་ནད་སེལ་མ།",
        "phonetic": "Rimné Selma",
        "meaning": "Orange; protects against contagious illness."
      },
      {
        "english": "Accomplisher of All Activities",
        "tibetan": "འཕྲིན་ལས་ཡོངས་རྫོགས།",
        "phonetic": "Trinlé Yongdzok",
        "meaning": "White; fulfills all virtuous aspirations."
      }
    ]
  },
  {
    "id": "three-provinces",
    "title": "Three Traditional Provinces",
    "tibetan": "ཆོལ་ཁ་གསུམ།",
    "phonetic": "Chölkha Sum",
    "category": "Everyday Culture",
    "count": 3,
    "desc": "The three historical cultural and geographic regions of Tibet.",
    "related": [
      "four-great-rivers",
      "three-dharma-kings",
      "four-festivals"
    ],
    "items": [
      {
        "english": "Ü-Tsang",
        "tibetan": "དབུས་གཙང་།",
        "phonetic": "Ü-Tsang",
        "meaning": "Central Tibet, home to Lhasa, Shigatse, and major historic monasteries."
      },
      {
        "english": "Kham",
        "tibetan": "ཁམས།",
        "phonetic": "Kham",
        "meaning": "Eastern Tibet, known for dramatic river gorges, trade routes, and horsemanship."
      },
      {
        "english": "Amdo",
        "tibetan": "ཨ་མདོ།",
        "phonetic": "Amdo",
        "meaning": "Northeastern Tibet, renowned for vast grasslands, nomadic culture, and scholars."
      }
    ]
  },
  {
    "id": "three-humors",
    "title": "Three Humors of Tibetan Medicine",
    "tibetan": "ཉེས་པ་གསུམ།",
    "phonetic": "Nyepa Sum",
    "category": "Everyday Culture",
    "count": 3,
    "desc": "The three physiological energies (Sowa Rikpa) whose balance sustains physical and mental health.",
    "related": [
      "six-tastes",
      "five-elements",
      "five-major-sciences"
    ],
    "items": [
      {
        "english": "Wind (Lung)",
        "tibetan": "རླུང་།",
        "phonetic": "Lung",
        "meaning": "Governs movement, breath, nerve impulses, and mental activity."
      },
      {
        "english": "Bile (Tripa)",
        "tibetan": "མཁྲིས་པ།",
        "phonetic": "Tripa",
        "meaning": "Governs body heat, digestion, metabolism, and sharp intellect."
      },
      {
        "english": "Phlegm (Beken)",
        "tibetan": "བད་ཀན།",
        "phonetic": "Beken",
        "meaning": "Governs bodily stability, joints, fluids, and calm endurance."
      }
    ]
  },
  {
    "id": "three-white-three-sweet",
    "title": "Three White & Three Sweet Foods",
    "tibetan": "དཀར་གསུམ་མངར་གསུམ།",
    "phonetic": "Kar Sum Ngar Sum",
    "category": "Everyday Culture",
    "count": 6,
    "desc": "Six pure, nourishing staple ingredients prized in Tibetan hospitality, medicine, and ritual offerings.",
    "related": [
      "six-tastes",
      "eight-traditional-offerings",
      "four-festivals"
    ],
    "items": [
      {
        "english": "Milk",
        "tibetan": "འོ་མ།",
        "phonetic": "Oma",
        "meaning": "First of the Three Whites, symbolizing purity and nourishment."
      },
      {
        "english": "Butter",
        "tibetan": "མར།",
        "phonetic": "Mar",
        "meaning": "Second of the Three Whites, staple of Tibetan tea and ritual lamps."
      },
      {
        "english": "Yogurt",
        "tibetan": "ཞོ།",
        "phonetic": "Zho",
        "meaning": "Third of the Three Whites, offered during festivals like Shotön."
      },
      {
        "english": "Honey",
        "tibetan": "སྦྲང་རྩི།",
        "phonetic": "Drangtsi",
        "meaning": "First of the Three Sweets, prized in traditional medicine and offerings."
      },
      {
        "english": "Sugar",
        "tibetan": "ཀ་ར།",
        "phonetic": "Kara",
        "meaning": "Second of the Three Sweets, mixed into auspicious festive dishes."
      },
      {
        "english": "Molasses",
        "tibetan": "བུ་རམ།",
        "phonetic": "Buram",
        "meaning": "Third of the Three Sweets, unrefined cane sugar used in torma offerings."
      }
    ]
  },
  {
    "id": "four-festivals",
    "title": "Four Major Tibetan Festivals",
    "tibetan": "དུས་ཆེན་བཞི།",
    "phonetic": "Düchen Zhi",
    "category": "Everyday Culture",
    "count": 4,
    "desc": "The four major annual celebrations structuring the Tibetan cultural and religious calendar.",
    "related": [
      "twelve-months",
      "twelve-deeds",
      "four-seasons"
    ],
    "items": [
      {
        "english": "Losar",
        "tibetan": "ལོ་གསར།",
        "phonetic": "Losar",
        "meaning": "Tibetan New Year, celebrated with family gatherings, khapse pastries, and prayers."
      },
      {
        "english": "Saga Dawa",
        "tibetan": "ས་ག་ཟླ་བ།",
        "phonetic": "Saga Dawa",
        "meaning": "Commemorates the Buddha’s birth, enlightenment, and passing into parinirvana."
      },
      {
        "english": "Chökhor Düchen",
        "tibetan": "ཆོས་འཁོར་དུས་ཆེན།",
        "phonetic": "Chökhor Düchen",
        "meaning": "Celebrates the Buddha’s first teaching of the Four Noble Truths."
      },
      {
        "english": "Lhabab Düchen",
        "tibetan": "ལྷ་བབས་དུས་ཆེན།",
        "phonetic": "Lhabab Düchen",
        "meaning": "Marks the Buddha’s return to earth after teaching his mother in the god realm."
      }
    ]
  },
  {
    "id": "four-vowel-signs",
    "title": "Four Vowel Signs",
    "tibetan": "དབྱངས་བཞི།",
    "phonetic": "Yang Zhi",
    "category": "Everyday Culture",
    "count": 4,
    "desc": "The four vowel diacritics added above or below Tibetan consonants (which carry an inherent “a” sound).",
    "related": [
      "five-major-sciences",
      "ten-sciences",
      "three-dharma-kings"
    ],
    "items": [
      {
        "english": "Gigu (i)",
        "tibetan": "གི་གུ",
        "phonetic": "Gigu",
        "meaning": "Curved mark written above a consonant to produce the “i” sound (ི)."
      },
      {
        "english": "Zhabkyu (u)",
        "tibetan": "ཞབས་ཀྱུ།",
        "phonetic": "Zhabkyu",
        "meaning": "Hook written below a consonant to produce the “u” sound (ུ)."
      },
      {
        "english": "Drengbu (e)",
        "tibetan": "འགྲེང་བུ།",
        "phonetic": "Drengbu",
        "meaning": "Diagonal stroke above a consonant to produce the “e” sound (ེ)."
      },
      {
        "english": "Naro (o)",
        "tibetan": "ན་རོ།",
        "phonetic": "Naro",
        "meaning": "Winged mark above a consonant to produce the “o” sound (ོ)."
      }
    ]
  },
  {
    "id": "four-great-rivers",
    "title": "Four Great Rivers of Tibet",
    "tibetan": "གཙང་པོ་ཆེན་པོ་བཞི།",
    "phonetic": "Tsangpo Chenpo Zhi",
    "category": "Everyday Culture",
    "count": 4,
    "desc": "Asia’s four legendary rivers rising near sacred Mount Kailash, each named after a noble animal.",
    "related": [
      "three-provinces",
      "four-cardinal-directions",
      "five-elements"
    ],
    "items": [
      {
        "english": "Yarlung Tsangpo (Horse River)",
        "tibetan": "རྟ་མཆོག་ཁ་འབབ།",
        "phonetic": "Tachok Khabab",
        "meaning": "Flows east across southern Tibet, becoming the Brahmaputra."
      },
      {
        "english": "Indus (Lion River)",
        "tibetan": "སེང་གེ་ཁ་འབབ།",
        "phonetic": "Sengé Khabab",
        "meaning": "Flows north and west through Ladakh and Pakistan to the Arabian Sea."
      },
      {
        "english": "Sutlej (Elephant River)",
        "tibetan": "གླང་ཆེན་ཁ་འབབ།",
        "phonetic": "Langchen Khabab",
        "meaning": "Flows west through western Tibet and northern India into the Indus basin."
      },
      {
        "english": "Karnali (Peacock River)",
        "tibetan": "རྨ་བྱ་ཁ་འབབ།",
        "phonetic": "Maja Khabab",
        "meaning": "Flows south through western Nepal, joining the Ganges river system."
      }
    ]
  },
  {
    "id": "five-major-sciences",
    "title": "Five Major Traditional Sciences",
    "tibetan": "རིག་གནས་ཆེ་བ་ལྔ།",
    "phonetic": "Rikné Chewa Nga",
    "category": "Everyday Culture",
    "count": 5,
    "desc": "The five core disciplines of classical Tibetan scholarship and monastic university education.",
    "related": [
      "five-minor-sciences",
      "ten-sciences",
      "three-humors"
    ],
    "items": [
      {
        "english": "Arts & Crafts",
        "tibetan": "བཟོ་རིག་པ།",
        "phonetic": "Zorikpa",
        "meaning": "Painting, sculpture, architecture, calligraphy, and traditional craftsmanship."
      },
      {
        "english": "Medicine",
        "tibetan": "གསོ་བ་རིག་པ།",
        "phonetic": "Sowa Rikpa",
        "meaning": "Traditional Tibetan healing, anatomy, pharmacology, and humoral balance."
      },
      {
        "english": "Grammar & Language",
        "tibetan": "སྒྲ་རིག་པ།",
        "phonetic": "Drarikpa",
        "meaning": "Sanskrit and Tibetan linguistics, spelling, and textual precision."
      },
      {
        "english": "Logic & Epistemology",
        "tibetan": "གཏན་ཚིགས་རིག་པ།",
        "phonetic": "Tentsik Rikpa",
        "meaning": "Valid cognition, reasoning, and formal monastic debate."
      },
      {
        "english": "Inner Science",
        "tibetan": "ནང་དོན་རིག་པ།",
        "phonetic": "Nangdön Rikpa",
        "meaning": "Buddhist philosophy, psychology, and contemplative practice."
      }
    ]
  },
  {
    "id": "five-minor-sciences",
    "title": "Five Minor Traditional Sciences",
    "tibetan": "རིག་གནས་ཆུང་བ་ལྔ།",
    "phonetic": "Rikné Chungwa Nga",
    "category": "Everyday Culture",
    "count": 5,
    "desc": "The five literary, performing, and astronomical arts complementing the five major sciences.",
    "related": [
      "five-major-sciences",
      "ten-sciences",
      "rabjung-cycle"
    ],
    "items": [
      {
        "english": "Poetry",
        "tibetan": "སྙན་ངག",
        "phonetic": "Nyenngak",
        "meaning": "Classical poetics, metaphor, and ornamental literary composition."
      },
      {
        "english": "Synonymy",
        "tibetan": "མངོན་བརྗོད།",
        "phonetic": "Ngönjö",
        "meaning": "Rich poetic vocabulary and traditional epithets for objects and beings."
      },
      {
        "english": "Prosody (Metrics)",
        "tibetan": "སྡེབ་སྦྱོར།",
        "phonetic": "Debjor",
        "meaning": "Syllabic meter, rhythm, and verse structure."
      },
      {
        "english": "Drama",
        "tibetan": "ཟློས་གར།",
        "phonetic": "Dögar",
        "meaning": "Performing arts, sacred dance, and traditional Tibetan opera (Lhamo)."
      },
      {
        "english": "Astrology & Astronomy",
        "tibetan": "སྐར་རྩིས།",
        "phonetic": "Kartsi",
        "meaning": "Calendar calculation, planetary cycles, and elemental divination."
      }
    ]
  },
  {
    "id": "six-tastes",
    "title": "Six Tastes of Tibetan Medicine",
    "tibetan": "རོ་དྲུག",
    "phonetic": "Ro Druk",
    "category": "Everyday Culture",
    "count": 6,
    "desc": "The six flavors in Sowa Rikpa, each formed by a pair of elements to balance the three humors.",
    "related": [
      "three-humors",
      "five-elements",
      "three-white-three-sweet"
    ],
    "items": [
      {
        "english": "Sweet",
        "tibetan": "མངར་བ།",
        "phonetic": "Ngarwa",
        "meaning": "Earth + Water; builds strength and pacifies Wind and Bile."
      },
      {
        "english": "Sour",
        "tibetan": "སྐྱུར་བ།",
        "phonetic": "Kyurwa",
        "meaning": "Earth + Fire; stimulates digestion and warms the body."
      },
      {
        "english": "Salty",
        "tibetan": "ལན་ཚྭ་བ།",
        "phonetic": "Lentsawa",
        "meaning": "Water + Fire; softens blockages and aids appetite."
      },
      {
        "english": "Bitter",
        "tibetan": "ཁ་བ།",
        "phonetic": "Khawa",
        "meaning": "Water + Wind; cools heat, clears toxins, and pacifies Bile."
      },
      {
        "english": "Pungent",
        "tibetan": "ཚ་བ།",
        "phonetic": "Tsawa",
        "meaning": "Fire + Wind; opens channels and clears excess Phlegm."
      },
      {
        "english": "Astringent",
        "tibetan": "བསྐ་བ།",
        "phonetic": "Kawa",
        "meaning": "Earth + Wind; dries excess moisture and heals tissues."
      }
    ]
  },
  {
    "id": "ten-sciences",
    "title": "Ten Traditional Sciences",
    "tibetan": "རིག་གནས་བཅུ།",
    "phonetic": "Rikné Chu",
    "category": "Everyday Culture",
    "count": 10,
    "desc": "The complete classical Tibetan curriculum uniting the five major and five minor fields of knowledge.",
    "related": [
      "five-major-sciences",
      "five-minor-sciences",
      "six-ornaments"
    ],
    "items": [
      {
        "english": "Arts & Crafts",
        "tibetan": "བཟོ་རིག་པ།",
        "phonetic": "Zorikpa",
        "meaning": "Major science: visual arts, architecture, and crafts."
      },
      {
        "english": "Medicine",
        "tibetan": "གསོ་བ་རིག་པ།",
        "phonetic": "Sowa Rikpa",
        "meaning": "Major science: holistic Tibetan medical tradition."
      },
      {
        "english": "Grammar",
        "tibetan": "སྒྲ་རིག་པ།",
        "phonetic": "Drarikpa",
        "meaning": "Major science: language structure and linguistics."
      },
      {
        "english": "Logic",
        "tibetan": "གཏན་ཚིགས་རིག་པ།",
        "phonetic": "Tentsik Rikpa",
        "meaning": "Major science: reasoning and debate."
      },
      {
        "english": "Inner Science",
        "tibetan": "ནང་དོན་རིག་པ།",
        "phonetic": "Nangdön Rikpa",
        "meaning": "Major science: Buddhist philosophy and mind science."
      },
      {
        "english": "Poetry",
        "tibetan": "སྙན་ངག",
        "phonetic": "Nyenngak",
        "meaning": "Minor science: literary aesthetics and poetic figures."
      },
      {
        "english": "Synonymy",
        "tibetan": "མངོན་བརྗོད།",
        "phonetic": "Ngönjö",
        "meaning": "Minor science: classical lexicon of poetic names."
      },
      {
        "english": "Prosody",
        "tibetan": "སྡེབ་སྦྱོར།",
        "phonetic": "Debjor",
        "meaning": "Minor science: verse meter and rhythm."
      },
      {
        "english": "Drama",
        "tibetan": "ཟློས་གར།",
        "phonetic": "Dögar",
        "meaning": "Minor science: theater, dance, and storytelling."
      },
      {
        "english": "Astrology",
        "tibetan": "སྐར་རྩིས།",
        "phonetic": "Kartsi",
        "meaning": "Minor science: astronomy, almanacs, and timekeeping."
      }
    ]
  }
];

/** Temporarily withheld from the Treasury directory. Move an entry back into
 *  CULTURAL_LISTS (and restore any related-collection links to it) to bring it back. */
export const HELD_CULTURAL_LISTS: CulturalList[] = [
  {
    "id": "eighty-four-mahasiddhas",
    "title": "Eighty-Four Mahasiddhas",
    "tibetan": "གྲུབ་ཆེན་བརྒྱད་ཅུ་རྩ་བཞི།",
    "phonetic": "Drubchen Gyéchu Tsazhi",
    "category": "Lineage & Figures",
    "count": 84,
    "desc": "The eighty-four realized tantric masters of classical India, represented here by 12 renowned core figures.",
    "related": [
      "six-ornaments",
      "eight-practice-lineages",
      "four-major-schools"
    ],
    "items": [
      {
        "english": "Luipa",
        "tibetan": "ལཱུ་ཨི་པ།",
        "phonetic": "Luipa",
        "meaning": "The “Fish-Gut Eater,” famed for transcending all notions of purity and impurity."
      },
      {
        "english": "Saraha",
        "tibetan": "ས་ར་ཧ།",
        "phonetic": "Saraha",
        "meaning": "The “Arrow-Maker,” pioneer of Mahamudra and songs of realization (Dohas)."
      },
      {
        "english": "Tilopa",
        "tibetan": "ཏཻ་ལོ་པ།",
        "phonetic": "Tilopa",
        "meaning": "Sesame-seed pounder; root guru of the Kagyu lineage."
      },
      {
        "english": "Naropa",
        "tibetan": "ནཱ་རོ་པ།",
        "phonetic": "Naropa",
        "meaning": "Nalanda scholar who endured twelve hardships under Tilopa; teacher of Marpa."
      },
      {
        "english": "Virupa",
        "tibetan": "བི་རཱུ་པ།",
        "phonetic": "Virupa",
        "meaning": "Stopped the sun in the sky; source of the Sakya Lamdré lineage."
      },
      {
        "english": "Dombi Heruka",
        "tibetan": "ཌོམྦྷི་ཧེ་རུ་ཀ",
        "phonetic": "Dombi Heruka",
        "meaning": "King who rode a pregnant tigress holding a poisonous snake as a whip."
      },
      {
        "english": "Shavaripa",
        "tibetan": "ཤ་བ་རི་པ།",
        "phonetic": "Shavaripa",
        "meaning": "The hunter who mastered compassion and taught Maitripa."
      },
      {
        "english": "Maitripa",
        "tibetan": "མཻ་ཏྲི་པ།",
        "phonetic": "Maitripa",
        "meaning": "Master of Mahamudra and teacher of Marpa the Translator."
      },
      {
        "english": "Kukkuripa",
        "tibetan": "ཀུ་ཀུ་རི་པ།",
        "phonetic": "Kukkuripa",
        "meaning": "The “Dog-Lover” who chose compassion for a stray dog over heavenly bliss."
      },
      {
        "english": "Ghantapa",
        "tibetan": "དྲིལ་བུ་པ།",
        "phonetic": "Drilbupa",
        "meaning": "Master of the Chakrasamvara Tantra, known as the “Bell-Ringer.”"
      },
      {
        "english": "Shantideva",
        "tibetan": "ཞི་བ་ལྷ།",
        "phonetic": "Zhiwa Lha",
        "meaning": "Author of The Way of the Bodhisattva (Bodhicharyavatara)."
      },
      {
        "english": "Lakshminkara",
        "tibetan": "ལཀྴྨཱིངྐ་ར།",
        "phonetic": "Lakshminkara",
        "meaning": "Renowned female mahasiddha who taught that awakening lives in everyday life."
      }
    ]
  },
];

export const CULTURAL_ITEM_COUNT = CULTURAL_LISTS.reduce(
  (total, list) => total + list.items.length,
  0,
);

export function getCulturalList(id: string) {
  return CULTURAL_LISTS.find((list) => list.id === id);
}

export function culturalItemId(listId: string, itemIndex: number) {
  return `${listId}::${itemIndex}`;
}
