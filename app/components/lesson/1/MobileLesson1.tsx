// app/components/lesson/1/MobileLesson1.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2, Volume2 } from "lucide-react";

import { useAudio } from "@/hooks/useAudio";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { 
  CONSONANTS, 
  VOCAB, 
  STEPS, 
  TONE_META, 
  TONE_HEX, 
  GENDER_META, 
  generateFinalQuiz, 
  Consonant, 
  Tone, 
  Gender 
} from "@/app/data/lesson1";

import { MobileStepPlayer } from "../MobileStepPlayer";
import QuizModule from "@/app/components/QuizModule";
import PracticeSuite from "@/app/components/practice/PracticeSuite";
import { InstructionModal } from "@/app/components/ui/InstructionModal";

export function MobileLesson1() {
  const router = useRouter();
  const { playAudio, stopAudio, playErrorBeep, playingItem } = useAudio();
  const { markComplete } = useLessonProgress(STEPS.length);

  const totalSteps = 11; 
  const MODULE_ID = 1;

  // Initialize from saved step so "Resume lesson" jumps to the exact point
  const [currentStep, setCurrentStep] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`tibetan_mobile_lesson_${MODULE_ID}_step`);
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < totalSteps) return parsed;
      }
    }
    return 0;
  });

  // State for the Bottom Sheet Inspector
  const [selectedConsonant, setSelectedConsonant] = useState<Consonant | null>(null);

  // Filter state for Step 2 (The Alphabet)
  const [alphabetFilter, setAlphabetFilter] = useState<"all" | Tone>("all");

  // Instruction Modal State
  const [showInstructions, setShowInstructions] = useState(false);
  const [hasSeenInstructions, setHasSeenInstructions] = useState(false);

  // Auto-trigger the App Guide on the Alphabet Step
  useEffect(() => {
    if (currentStep === 2 && !hasSeenInstructions) {
      setShowInstructions(true);
      setHasSeenInstructions(true);
    }
  }, [currentStep, hasSeenInstructions]);

  // Sync mobile steps to web progress
  const webStepMap = [0, 0, 1, 1, 2, 3, 4, 5, 5, 6, 7]; 

  const handleNext = () => {
    stopAudio();
    markComplete(webStepMap[currentStep], currentStep === 8); 
    if (currentStep < totalSteps - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      if (typeof window !== "undefined") {
        localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, next.toString());
        localStorage.setItem("tibetan_last_active_lesson", MODULE_ID.toString());
      }
    } else {
      if (typeof window !== "undefined") {
        localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, "0");
        localStorage.setItem("tibetan_last_active_lesson", "2");
      }
      router.push("/dashboard/lessons/2");
    }
  };

  const handlePrevious = () => {
    stopAudio();
    if (currentStep > 0) {
      const prev = currentStep - 1;
      setCurrentStep(prev);
      if (typeof window !== "undefined") {
        localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, prev.toString());
        localStorage.setItem("tibetan_last_active_lesson", MODULE_ID.toString());
      }
    }
  };

  const jumpToStep = (targetStep: number) => {
    stopAudio();
    setCurrentStep(targetStep);
    if (typeof window !== "undefined") {
      localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, targetStep.toString());
      localStorage.setItem("tibetan_last_active_lesson", MODULE_ID.toString());
    }
  };

  const handleClose = () => {
    stopAudio();
    router.push("/dashboard/lessons?hub=beginner-1");
  };

  // Filter consonants according to the active tab
  const filteredConsonants = useMemo(() => {
    return alphabetFilter === "all" 
      ? CONSONANTS 
      : CONSONANTS.filter((c) => c.tone === alphabetFilter);
  }, [alphabetFilter]);

  // Format data for the Practice Suite
  const practiceGroups = useMemo(() => [
    { name: "Consonants", items: CONSONANTS.map(c => ({ id: `c-${c.tib}`, tibetan: c.tib, reading: c.pron, english: TONE_META[c.tone].short, audioTarget: c.tib })) },
    { name: "Vocabulary", items: VOCAB.map(v => ({ id: `v-${v.tib}`, tibetan: v.tib, reading: v.translit, english: v.en, audioTarget: v.tib, emoji: v.emoji })) }
  ], []);

  const openInspector = (c: Consonant) => {
    setSelectedConsonant(c);
    playAudio(c.tib); 
  };

  const closeInspector = () => {
    stopAudio();
    setSelectedConsonant(null);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      // ---------------------------------------------------------
      // STEP 0: WELCOME HERO CARD
      // ---------------------------------------------------------
      case 0:
        return (
          <div className="pb-4">
            <div className="bg-surface rounded-[1.5rem] border border-border-subtle shadow-sm overflow-hidden">
              <div className="w-full h-40 sm:h-48 bg-surface-muted overflow-hidden relative">
                <img 
                  src="/loplao-hero-scene.jpg" 
                  alt="Himalayan Monastery and Mountains" 
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="p-5 pt-5">
                <h2 className="font-serif text-[26px] leading-tight font-bold text-ink mb-1">
                  The 30 Consonants
                </h2>
                <div lang="bo" className="font-tibetan text-xl leading-normal text-ink-light mb-4">
                  གསལ་བྱེད་སུམ་ཅུ།
                </div>
                <p className="text-[13.5px] leading-relaxed text-ink/80 mb-3.5">
                  The Tibetan alphabet is built on thirty root letters — the foundation of every word you will read, write, and speak.
                </p>

                <hr className="border-border-subtle mb-3.5" />

                <div className="grid grid-cols-3 divide-x divide-border-subtle text-center py-0.5">
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">30</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Letters</div>
                  </div>
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">4</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Tones</div>
                  </div>
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">5</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Genders</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );  

      // ---------------------------------------------------------
      // STEP 1: WHAT YOU'LL LEARN
      // ---------------------------------------------------------
      case 1:
        return (
          <div className="pb-6">
            <div className="bg-surface rounded-[1.5rem] p-6 sm:p-7 shadow-sm border border-border-subtle">
              <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand-dark mb-6">
                Syllabus Overview
              </div>
              <div className="space-y-1">
                {[
                  { mod: "MODULE 01", title: "The 30 root consonants", targetStep: 2 },
                  { mod: "MODULE 02", title: "Understanding tone", targetStep: 4 },
                  { mod: "MODULE 03", title: "The three root sounds", targetStep: 5 },
                  { mod: "MODULE 04", title: "Traditional gender classification", targetStep: 6 },
                  { mod: "MODULE 05", title: "Vocabulary built from the 30 consonants", targetStep: 7 },
                  { mod: "MODULE 06", title: "Practice & exercises", targetStep: 9 },
                ].map((item, idx) => (
                  <button
                    key={item.mod}
                    type="button"
                    onClick={() => jumpToStep(item.targetStep)}
                    className={`w-full text-left flex items-center justify-between gap-3 py-3 active:opacity-70 transition-opacity ${idx !== 0 ? "border-t border-border-subtle/70" : ""}`}
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted">{item.mod}</div>
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-brand shrink-0"></span>
                        <span className="font-serif text-[17px] font-bold text-ink leading-snug">{item.title}</span>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-ink-muted shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 2: THE ALPHABET
      // ---------------------------------------------------------
      case 2:
        return (
          <div className="space-y-5 pb-6 flex flex-col">
            <div className="flex flex-wrap gap-2">
              {(["all", "high-unasp", "high-asp", "low-asp", "low-nasal"] as const).map((k) => {
                const isSelected = alphabetFilter === k;
                return (
                  <button
                    key={k}
                    onClick={() => setAlphabetFilter(k)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all ${
                      isSelected ? "bg-ink text-white border-ink shadow-sm" : "bg-white text-ink-muted border-border-subtle hover:text-ink active:scale-95"
                    }`}
                  >
                    {k !== "all" && <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: TONE_HEX[k] }} />}
                    <span>{k === "all" ? `All ${CONSONANTS.length}` : TONE_META[k].short}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {filteredConsonants.map((c) => (
                <button 
                  key={c.tib + c.translit}
                  onClick={() => openInspector(c)}
                  className="group relative bg-white rounded-[1rem] sm:rounded-[1.25rem] aspect-square shadow-sm border border-border-subtle flex flex-col items-center justify-center text-center active:scale-95 transition-all overflow-hidden p-1.5 sm:p-2"
                >
                  <span className="absolute inset-x-0 top-0 h-[4px]" style={{ backgroundColor: TONE_HEX[c.tone] }} />
                  <span lang="bo" className="font-tibetan text-3xl sm:text-4xl text-ink leading-normal mt-0.5 sm:mt-1">{c.tib}</span>
                  <span className="font-serif text-[11px] sm:text-[12px] italic text-ink-muted mt-0.5 sm:mt-1">{c.translit}</span>
                </button>
              ))}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 3: FIRST MASTERY CHECK
      // ---------------------------------------------------------
      case 3:
        return (
          <div className="pb-6">
            <QuizModule 
              moduleId={1}
              title="Mastery Check · 30 Consonants" 
              intro="Test your listening before you move on." 
              data={CONSONANTS} 
              playAudio={playAudio} 
              stopAudio={stopAudio}
              playingItem={playingItem} 
              playErrorBeep={playErrorBeep} 
              questionCount={30} 
              isUnlockTest={false} 
              isLesson1={true}
              hideHeader={true}
            />
          </div>
        );

      // ---------------------------------------------------------
      // STEP 4: UNDERSTANDING TONE
      // ---------------------------------------------------------
      case 4:
        return (
          <div className="pb-6">
            <div className="bg-white rounded-[1.5rem] border border-border-subtle shadow-sm flex flex-col overflow-hidden divide-y divide-border-subtle">
              {(Object.keys(TONE_META) as Tone[]).map((t) => {
                const m = TONE_META[t];
                const hex = TONE_HEX[t];
                const letters = CONSONANTS.filter((c) => c.tone === t);
                return (
                  <div key={t} className="p-6 relative" style={{ borderLeft: `4px solid ${hex}` }}>
                    <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 ${m.swatch} ${m.text}`}>
                      {m.short}
                    </div>
                    <div className="font-serif text-3xl font-bold text-ink mb-3">{letters.length} letters</div>
                    <p className="text-[14px] leading-relaxed text-ink/80 mb-6">{m.description}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      {letters.map((c) => (
                        <button 
                          key={c.tib} 
                          onClick={() => openInspector(c)} 
                          lang="bo"
                          className="w-11 h-11 flex items-center justify-center rounded-full font-tibetan text-2xl leading-normal transition-transform active:scale-95"
                          style={{ backgroundColor: `${hex}15`, color: hex, border: `1px solid ${hex}40` }}
                        >
                          {c.tib}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 5: THE THREE ROOT SOUNDS
      // ---------------------------------------------------------
      case 5:
        return (
          <div className="pb-6">
            <p className="text-[15px] leading-relaxed text-ink/80 mb-6">
              Traditional Tibetan phonology traces every consonant back to one of three root sounds — seed syllables that anchor a whole tone family.
            </p>
            <div className="bg-white rounded-[1.5rem] border border-border-subtle shadow-sm flex flex-col overflow-hidden divide-y divide-border-subtle">
              {[
                { tib: "ཨ", translit: "a", label: "Neutral root · High", swatch: "bg-sky-50", text: "text-sky-800", hex: "#0ea5e9", members: "ཨ ཀ ཅ ཏ པ ཙ", desc: "The neutral vowel carrier — a clean ‘a’ with no consonantal onset. Anchors the plain, unaspirated stops." },
                { tib: "ཧ", translit: "ha", label: "Aspirated root · Breath", swatch: "bg-amber-50", text: "text-amber-800", hex: "#f59e0b", members: "ཁ ཆ ཐ ཕ ཚ ཧ ཤ ས", desc: "The breath root — a light, aspirated ‘h’. Anchors the aspirated stops and fricatives." },
                { tib: "འ", translit: "'a", label: "Glottal root · Voiced flow", swatch: "bg-rose-50", text: "text-rose-800", hex: "#f43f5e", members: "ག ཇ ད བ ཛ ཞ ཟ འ ཡ ར ལ ང ཉ ན མ", desc: "The glottal root — a soft, voiced ‘a’ that carries the vowel without a hard onset. Anchors the low-register letters." },
              ].map(r => (
                <div key={r.tib} className="p-6 relative" style={{ borderLeft: `4px solid ${r.hex}` }}>
                  <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-6 ${r.swatch} ${r.text}`}>
                    {r.label}
                  </div>
                  
                  <div className="flex items-center gap-5 mb-4">
                    <button onClick={() => playAudio(r.tib)} lang="bo" className="font-tibetan text-5xl leading-normal text-ink active:opacity-50">{r.tib}</button>
                    <div className="flex flex-col gap-1">
                      <div className="font-serif text-2xl italic text-ink-muted">{r.translit}</div>
                      <button 
                        onClick={() => playAudio(r.tib)}
                        aria-label={`Play ${r.translit} audio`}
                        className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center border border-border-strong text-ink-muted active:text-brand"
                      >
                        {playingItem === r.tib ? <Loader2 size={14} className="animate-spin text-brand" /> : <Volume2 size={14} />}
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-[14px] text-ink/80 leading-relaxed mb-6">{r.desc}</p>
                  
                  <div className="pt-5 border-t border-border-subtle">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-3">Family</div>
                    <div className="flex flex-wrap gap-2">
                       {r.members.split(" ").map(letter => {
                         const c = CONSONANTS.find(con => con.tib === letter);
                         return (
                           <button 
                             key={letter} 
                             onClick={() => c && openInspector(c)} 
                             lang="bo"
                             className="w-11 h-11 flex items-center justify-center rounded-full font-tibetan text-2xl leading-normal transition-transform active:scale-95"
                             style={{ backgroundColor: `${r.hex}15`, color: r.hex, border: `1px solid ${r.hex}40` }}
                           >
                             {letter}
                           </button>
                         );
                       })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 6: GENDER CLASSIFICATION
      // ---------------------------------------------------------
      case 6:
        return (
          <div className="pb-6">
            <div className="bg-white rounded-[1.5rem] border border-border-subtle shadow-sm flex flex-col overflow-hidden divide-y divide-border-subtle">
              {(Object.keys(GENDER_META) as Gender[]).map(g => {
                const m = GENDER_META[g];
                const letters = CONSONANTS.filter((c) => c.gender === g);
                return (
                  <div key={g} className="p-6 relative" style={{ borderLeft: `4px solid ${m.color}` }}>
                    <div className="flex items-center justify-between mb-5">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest" style={{ backgroundColor: m.tint, color: m.color }}>
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }} />
                        {m.label}
                      </div>
                      <span lang="bo" className="font-tibetan text-2xl leading-normal" style={{ color: m.color }}>{m.tib}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {letters.map((c) => (
                        <button 
                          key={c.tib} 
                          onClick={() => openInspector(c)}
                          lang="bo"
                          className="w-11 h-11 flex items-center justify-center rounded-full font-tibetan text-2xl leading-normal transition-transform active:scale-95"
                          style={{ backgroundColor: `${m.color}15`, color: m.color, border: `1px solid ${m.color}40` }}
                        >
                          {c.tib}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 7: VOCABULARY
      // ---------------------------------------------------------
      case 7:
        return (
          <div className="pb-6">
            <div className="grid grid-cols-2 gap-3">
              {VOCAB.map((v) => (
                <button 
                  key={v.tib}
                  onClick={() => playAudio(v.tib)}
                  className="bg-white border border-border-subtle rounded-[1.5rem] p-5 flex flex-col items-center text-center shadow-sm active:scale-95 transition-transform"
                >
                  <span className="text-[40px] mb-3">{v.emoji}</span>
                  <span lang="bo" className="font-tibetan text-3xl leading-normal text-ink mb-1">{v.tib}</span>
                  <span className="font-mono text-[11px] tracking-widest text-ink-muted font-bold uppercase mb-1">[{v.translit.replace(/^\[+|\]+$/g, "")}]</span>
                  <span className="text-[14px] font-bold text-ink">{v.en}</span>
                </button>
              ))}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 8: VOCABULARY MASTERY CHECK
      // ---------------------------------------------------------
      case 8:
        return (
          <div className="pb-6">
            <QuizModule
              moduleId={1}
              title="Mastery Check · Vocabulary" 
              intro="Check your memory of the new words before moving on." 
              data={VOCAB} 
              playAudio={playAudio} 
              stopAudio={stopAudio}
              playingItem={playingItem} 
              playErrorBeep={playErrorBeep} 
              questionCount={18} 
              isVocabMatch={true} 
              hideHeader={true}
            />
          </div>
        );

      // ---------------------------------------------------------
      // STEP 9: PRACTICE DRILLS
      // ---------------------------------------------------------
      case 9:
        return (
          <div className="pb-6">
            <PracticeSuite groups={practiceGroups} playAudio={playAudio} playingItem={playingItem} playErrorBeep={playErrorBeep} isLesson1={true} />
          </div>
        );

      // ---------------------------------------------------------
      // STEP 10: FINAL MASTERY CHECK
      // ---------------------------------------------------------
      case 10:
        return (
          <div className="pb-6">
            <QuizModule 
              moduleId={1}
              title="Final Assessment" 
              intro="Score 80% or higher to unlock the next step: The Four Vowels." 
              questions={generateFinalQuiz()} 
              playAudio={playAudio} 
              stopAudio={stopAudio}
              playingItem={playingItem} 
              playErrorBeep={playErrorBeep} 
              isUnlockTest={true} 
              isLesson1={true} 
              nextLessonPath="/dashboard/lessons/2" 
              onPass={() => markComplete(10)} 
              hideHeader={true}
            />
          </div>
        );
    }
  };

  
  
  const stepTitles = [
    "Welcome to the 30 Consonants", 
    "What you'll learn", 
    "The alphabet", 
    "Mastery check", 
    "Understanding tone", 
    "The three root sounds", 
    "Traditional gender classification", 
    "Vocabulary", 
    "Vocabulary Mastery Check",
    "Practice & exercises", 
    "Final Mastery Check" 
  ];

  const stepTibetanTitles: (string | undefined)[] = [
    undefined,
    undefined,
    "གསལ་བྱེད་སུམ་ཅུ།",
    "སྦྱོང་ཚན།",
    "གདངས་ཀྱི་རྣམ་བཞག",
    "ང་རོའི་རྩ་བ་གསུམ།",
    "རྟགས་ཀྱི་དབྱེ་བ།",
    "ཚིག་གསར།",
    "ཚིག་གསར་སྦྱོང་ཚན།",
    "སྦྱོང་ཚན།",
    "རྒྱུགས་སྤྲོད།"
  ];

  return (
    <>
      <MobileStepPlayer
        currentStep={currentStep} 
        totalSteps={totalSteps} 
        onClose={handleClose} 
        onContinue={handleNext}
        onPrevious={currentStep > 0 ? handlePrevious : undefined}
        unitContext={`Unit 1 · Step ${currentStep + 1} of ${totalSteps}`} 
        title={stepTitles[currentStep]}
        tibetanTitle={stepTibetanTitles[currentStep]}
        continueText={currentStep === totalSteps - 1 ? "Finish Unit" : "Continue"}
        hideContinue={currentStep === totalSteps - 1} 
      >
  
        {renderStepContent()}
      </MobileStepPlayer>

      {/* THE BOTTOM SHEET (INSPECTOR) */}
      {selectedConsonant && (
        <>
          <div 
            className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-[110] transition-opacity"
            onClick={closeInspector}
          ></div>
          
          <div className="fixed bottom-0 inset-x-0 bg-paper rounded-t-[2rem] z-[120] shadow-2xl p-6 pb-safe animate-in slide-in-from-bottom-full duration-300">
            <div className="w-12 h-1.5 bg-ink/10 rounded-full mx-auto mb-6"></div>
            
            <div className="flex justify-between items-start mb-6">
              <div className="flex gap-5 items-center">
                <span lang="bo" className="font-tibetan text-[4.5rem] leading-normal text-ink">{selectedConsonant.tib}</span>
                <div>
                  <div className="font-serif text-2xl italic text-ink">{selectedConsonant.translit}</div>
                  <div className="font-mono text-sm font-bold text-ink-muted">[{selectedConsonant.pron.replace(/^\[+|\]+$/g, "")}]</div>
                </div>
              </div>
              <button 
                onClick={() => playAudio(selectedConsonant.tib)}
                aria-label={`Play ${selectedConsonant.translit} audio`}
                className="w-14 h-14 rounded-full bg-brand flex items-center justify-center text-ink shadow-sm active:scale-95 transition-transform"
              >
                {playingItem === selectedConsonant.tib ? <Loader2 size={24} className="animate-spin" /> : <Volume2 size={24} />}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className={`p-4 rounded-2xl ${TONE_META[selectedConsonant.tone].swatch} bg-opacity-50`}>
                <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">Tone</div>
                <div className={`font-bold text-sm ${TONE_META[selectedConsonant.tone].text}`}>{TONE_META[selectedConsonant.tone].short}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-border-subtle" style={{ borderLeft: `4px solid ${GENDER_META[selectedConsonant.gender].color}` }}>
                <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">Gender</div>
                <div className="font-bold text-sm text-ink">{GENDER_META[selectedConsonant.gender].label}</div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-border-subtle">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-2">Textbook Note</div>
              <p className="text-[15px] leading-relaxed text-ink/90 italic">
                "{selectedConsonant.note}"
              </p>
            </div>
            
            <button 
              onClick={closeInspector}
              className="w-full mt-6 py-4 text-center font-bold text-ink hover:bg-ink/5 rounded-full transition-colors"
            >
              Close
            </button>
          </div>
        </>
      )}

      <InstructionModal isOpen={showInstructions} onClose={() => setShowInstructions(false)} />
    </>
  );
}