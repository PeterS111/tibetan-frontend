// app/components/lesson/6/MobileLesson6.tsx
"use client";

import { SpellingFormula, TibetanPart } from "@/app/components/ui/SpellingFormula";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Volume2, ArrowRight, BookOpen, Info, Sparkles } from "lucide-react";

import { useAudio } from "@/hooks/useAudio";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { 
  SUFFIXES, VOCAB, VOWEL_SHIFTS, POST_SUFFIX_DA_PAIRS, POST_SUFFIX_SA_PAIRS,
  generateFinalQuiz, 
  POST_SUFFIX_QUESTIONS, ROOT_LETTER_QUESTIONS, 
  type Suffix, type SuffixKey, type SuffixExample, type Family, FAMILY_META,
  type VowelShiftCell, type PostSuffixPair
} from "@/app/data/lesson6";

import { MobileStepPlayer } from "../MobileStepPlayer";
import QuizModule, { QuizQuestion } from "@/app/components/QuizModule";
import PracticeSuite from "@/app/components/practice/PracticeSuite";

export function MobileLesson6() {
  const router = useRouter();
  
  const { playAudio, stopAudio, playErrorBeep, playingItem } = useAudio();
  const { markComplete } = useLessonProgress(9);

  const totalSteps = 14; 
  const MODULE_ID = 6;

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
  
  const [selectedSuffix, setSelectedSuffix] = useState<Suffix | null>(null);
  const [selectedVowelShift, setSelectedVowelShift] = useState<(VowelShiftCell & { baseVowel: string; baseLabel: string }) | null>(null);
  const [selectedPostPair, setSelectedPostPair] = useState<PostSuffixPair | null>(null);
  const [activePost, setActivePost] = useState<"da" | "sa">("da");
  const [vocabFilter, setVocabFilter] = useState<"all" | SuffixKey>("all");

  const webStepMap = [0, 0, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6, 7, 8]; 

  const handleNext = () => {
    stopAudio();
    const currentWebStep = webStepMap[currentStep];
    markComplete(currentWebStep, currentStep === totalSteps - 1);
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
        localStorage.setItem("tibetan_last_active_lesson", "7");
      }
      router.push("/dashboard/lessons/7");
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

  const handleClose = () => {
    stopAudio();
    router.push("/dashboard/lessons?hub=beginner-1");
  };

  const closeSuffixInspector = () => {
    stopAudio();
    setSelectedSuffix(null);
  };

  const openVowelShiftInspector = (cell: VowelShiftCell, baseVowel: string, baseLabel: string) => {
    setSelectedVowelShift({ ...cell, baseVowel, baseLabel });
    playAudio(cell.word);
  };

  const closeVowelShiftInspector = () => {
    stopAudio();
    setSelectedVowelShift(null);
  };

  const openPostPairInspector = (pair: PostSuffixPair) => {
    setSelectedPostPair(pair);
    playAudio(pair.second);
  };

  const closePostPairInspector = () => {
    stopAudio();
    setSelectedPostPair(null);
  };

  const practiceGroups = useMemo(() => [
    { name: "Words", items: SUFFIXES.flatMap(p => p.examples.map(c => ({ id: `c-${c.word}`, tibetan: c.word, reading: `[${c.read}]`, english: c.gloss ?? FAMILY_META[p.family as Family].label, audioTarget: c.word }))) },
    { name: "Vocabulary", items: VOCAB.map(v => ({ id: `voc-${v.tib}`, tibetan: v.tib, reading: `[${v.read}]`, english: v.en, audioTarget: v.tib, emoji: v.emoji })) }
  ], []);

  const combinedSuffixQuiz = useMemo(() => {
    const qs: QuizQuestion[] = [];
    const allExamples = SUFFIXES.flatMap(s => s.examples);
    const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => 0.5 - Math.random());
    
    shuffle(allExamples).slice(0, 6).forEach(answer => {
       const wrongs = shuffle(allExamples.filter(x => x.word !== answer.word)).slice(0, 3);
       qs.push({
           questionText: "Listen to the spelling and select the matching word.", isAudioType: true, answer: answer.word, audioString: `${answer.word} spelling`, audioTarget: answer.word,
           choices: shuffle([answer, ...wrongs]).map(x => ({ tib: x.word, value: x.word }))
       });
    });

    shuffle(allExamples).slice(0, 6).forEach(answer => {
       const romanWrongs = shuffle(Array.from(new Set(allExamples.map(x => x.read))).filter(r => r !== answer.read)).slice(0, 3);
       qs.push({
         questionText: `How does ${answer.word} read?`, prominentTibetan: answer.word, answer: answer.read, audioString: answer.word,
         choices: shuffle([answer.read, ...romanWrongs]).map(x => ({ value: x, label: `[${x}]` }))
       });
    });

    return shuffle(qs);
  }, []);

  const finalQuizQuestions = useMemo(() => generateFinalQuiz(), []);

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
                  src="/06_suffixes_post_suffixes.jpg" 
                  alt="Suffixes and Post-suffixes Hero Scene" 
                  className="w-full h-full object-cover object-center"
                />
              </div>  

              <div className="p-5 pt-5">
                <h2 className="font-serif text-[26px] leading-tight font-bold text-ink mb-1">
                  Suffixes & Post-suffixes
                </h2>
                <div className="font-tibetan text-xl text-ink-light mb-4">
                  རྗེས་འཇུག་བཅུ་དང་ཡང་འཇུག་གཉིས།
                </div>
                <p className="text-[13.5px] leading-relaxed text-ink/80 mb-3.5">
                  Ten letters may follow the root letter to close a syllable and colour its vowel. A further two letters — ད and ས — may sit beyond the suffix as a silent post-suffix.
                </p>

                <hr className="border-border-subtle mb-3.5" />

                <div className="grid grid-cols-3 divide-x divide-border-subtle text-center py-0.5">
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">10</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Suffixes</div>
                  </div>
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">4</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Vowel Shifts</div>
                  </div>
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">2</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Post-suffixes</div>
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

              <div className="space-y-5">
                {[
                  { mod: "MODULE 01", title: "What is a suffix?" },
                  { mod: "MODULE 02", title: "Meet the ten suffixes" },
                  { mod: "MODULE 03", title: "When the vowel meets the suffix" },
                  { mod: "MODULE 04", title: "The two post-suffixes (Da & Sa)" },
                  { mod: "MODULE 05", title: "How to recognise the root letter" },
                  { mod: "MODULE 06", title: "Vocabulary & Practice" },
                ].map((item, idx) => (
                  <div 
                    key={item.mod} 
                    className={`flex flex-col gap-1 ${idx !== 0 ? "pt-4 border-t border-border-subtle/70" : ""}`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                      {item.mod}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-brand shrink-0"></span>
                      <span className="font-serif text-[17px] font-bold text-ink leading-snug">
                        {item.title}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 2: WHAT IS A SUFFIX?
      // ---------------------------------------------------------
      case 2:
        return (
          <div className="space-y-4 pb-6">
            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-border-subtle">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 bg-brand-light text-brand-dark"><ArrowRight size={14} /> After the root</div>
              <p className="text-[15px] leading-relaxed text-ink/90">A suffix — <span className="font-tibetan text-xl text-ink">རྗེས་འཇུག</span> — is a letter written <strong>immediately after</strong> the root. Only ten letters may take this seat.</p>
            </div>
            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-border-subtle">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 bg-brand-light text-brand-dark"><BookOpen size={14} /> Writing</div>
              <p className="text-[15px] leading-relaxed text-ink/90">Any consonant — even itself — may be followed by a suffix (e.g. <span className="font-tibetan text-xl text-ink">དད་</span>). Suffix <span className="font-tibetan text-xl text-ink">འ</span> is special: it may only appear when the root also carries a prefix.</p>
            </div>
            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-border-subtle">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 bg-brand-light text-brand-dark"><Volume2 size={14} /> Pronunciation</div>
              <p className="text-[15px] leading-relaxed text-ink/90">A suffix closes the syllable. Four of them — <span className="font-tibetan text-xl font-bold text-ink">ད ན ལ ས</span> — recolour the preceding vowel into a fronted <em>[e / ü / ö]</em>.</p>
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 3: MEET THE TEN SUFFIXES
      // ---------------------------------------------------------
      case 3:
        return (
          <div className="pb-6">
            <div className="bg-surface-muted rounded-[1.5rem] p-5 border border-border-subtle mb-6 shadow-sm text-center">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-2">The 10 Suffixes</div>
              <p className="text-[14px] text-ink-light leading-relaxed">Tap each suffix to explore its pronunciation rules, examples, and spelling walk-through.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {SUFFIXES.map((s) => (
                
				
				<button key={s.key} onClick={() => setSelectedSuffix(s)} className="bg-white rounded-[1.25rem] p-5 flex flex-col items-center justify-center text-center active:scale-95 transition-transform shadow-sm border border-border-subtle relative overflow-hidden">
                  <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: s.accent }} />
                  <span className="font-tibetan text-[40px] text-ink leading-none mb-3 pt-2" style={{ color: s.accent }}>{s.head}</span>
                  <span className="text-[13px] font-bold text-ink mb-1">Suffix {s.latin}</span>
				
                  <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">{s.reads}</span>
                </button>
              ))}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // STEP 4: MASTERY CHECK · SUFFIXES
      // ---------------------------------------------------------
      case 4: return <div className="pb-6"><QuizModule moduleId={6} title="Mastery Check · Suffixes" questions={combinedSuffixQuiz} playAudio={playAudio} stopAudio={stopAudio} playingItem={playingItem} playErrorBeep={playErrorBeep} hideHeader={true} isUnlockTest={false} /></div>;

      // ---------------------------------------------------------
      // STEP 5: WHEN THE VOWEL MEETS THE SUFFIX
      // ---------------------------------------------------------
      case 5:
        return (
          <div className="pb-6">
            <p className="text-[15px] leading-relaxed text-ink/90 mb-5">Four suffixes — <span lang="bo" className="font-tibetan font-normal text-ink text-xl leading-[1.8]">ད ན ལ ས</span> — recolour the vowel that precedes them. Tap any card to open its pronunciation &amp; spelling walkthrough.</p>
            {VOWEL_SHIFTS.map((vs) => (
               <div key={vs.label} className="bg-white rounded-[1.5rem] p-4 sm:p-5 shadow-sm border border-border-subtle mb-4">
                  <div className="flex items-center gap-3 mb-4 border-b border-border-subtle pb-3">
                     <button type="button" onClick={() => playAudio(vs.audioTarget)} className="min-w-[48px] min-h-[48px] rounded-full bg-brand text-ink flex items-center justify-center relative active:scale-95 transition-transform shrink-0">
                        <span lang="bo" className="font-tibetan text-3xl leading-[1.8]">{vs.vowel}</span>
                        {playingItem === vs.audioTarget && <Loader2 size={16} className="absolute -top-1 -right-1 animate-spin text-brand-dark" />}
                     </button>
                     <div>
                       <span className="block font-bold text-lg text-ink">{vs.label}</span>
                       <span className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted">Tap vowel to listen</span>
                     </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                     {vs.cells.map((cell) => (
                       <button
                         key={cell.word}
                         type="button"
                         onClick={() => openVowelShiftInspector(cell, vs.vowel, vs.label)}
                         className="min-h-[88px] bg-surface-muted rounded-2xl py-3 px-2 flex flex-col items-center justify-center active:scale-95 transition-transform relative border border-border-subtle/70"
                       >
                         <span lang="bo" className="absolute top-2 left-2.5 text-sm font-tibetan opacity-65 leading-none" style={{ color: cell.accent }}>{cell.suffix}</span>
                         <span lang="bo" className="font-tibetan font-normal text-[2rem] leading-[1.8]" style={{ color: cell.accent }}>{cell.word}</span>
                         <span className="text-xs font-mono font-bold text-ink-muted">[{cell.read}]</span>
                       </button>
                     ))}
                  </div>
               </div>
            ))}
          </div>
        );

      // ---------------------------------------------------------
      // STEP 6: THE POST-SUFFIXES
      // ---------------------------------------------------------
      case 6:
        return (
          <div className="space-y-4 pb-6">
            <p className="text-[15px] leading-relaxed text-ink/90 mb-4">Only two letters — <span lang="bo" className="font-tibetan font-normal text-ink text-xl leading-[1.8]">ད</span> and <span lang="bo" className="font-tibetan font-normal text-ink text-xl leading-[1.8]">ས</span> — may sit <em>after</em> a suffix. They are <strong>silent</strong>. Tap any card to hear pronunciation and spelling.</p>

            <div className="flex gap-2 mb-2">
              <button type="button" onClick={() => setActivePost("da")} className={`flex-1 min-h-[56px] flex flex-col items-center justify-center py-2.5 rounded-2xl border transition-colors ${activePost === "da" ? "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300 shadow-sm" : "bg-white text-ink-muted border-border-subtle"}`}>
                <span className="text-[9px] font-bold uppercase tracking-widest mb-0.5">Historical</span>
                <span lang="bo" className="font-tibetan font-normal text-[24px] leading-[1.8]" style={{ color: activePost === "da" ? "#c026d3" : "currentColor" }}>ད</span>
              </button>
              <button type="button" onClick={() => setActivePost("sa")} className={`flex-1 min-h-[56px] flex flex-col items-center justify-center py-2.5 rounded-2xl border transition-colors ${activePost === "sa" ? "bg-sky-50 text-sky-800 border-sky-300 shadow-sm" : "bg-white text-ink-muted border-border-subtle"}`}>
                <span className="text-[9px] font-bold uppercase tracking-widest mb-0.5">Still in use</span>
                <span lang="bo" className="font-tibetan font-normal text-[24px] leading-[1.8]" style={{ color: activePost === "sa" ? "#0284c7" : "currentColor" }}>ས</span>
              </button>
            </div>

            {activePost === "da" && (
              <div className="bg-white rounded-[1.5rem] border border-border-subtle shadow-sm flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 p-4 sm:p-5">
                <p className="text-[13px] font-bold leading-relaxed text-ink-light mb-4">No longer written in modern Tibetan spelling, but grammatically words behave <em>as if</em> it were there.</p>
                <div className="space-y-3">
                  {POST_SUFFIX_DA_PAIRS.map((pair) => (
                    <button
                      key={pair.first}
                      type="button"
                      onClick={() => openPostPairInspector(pair)}
                      className="w-full text-left bg-surface rounded-[1.25rem] border border-border-subtle overflow-hidden active:scale-[0.98] transition-transform shadow-xs"
                    >
                      <div className="flex divide-x divide-border-subtle border-b border-border-subtle">
                        <div className="flex-1 p-3.5 flex flex-col items-center justify-center bg-surface-muted">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">{pair.firstLabel}</span>
                          <span lang="bo" className="font-tibetan font-normal text-2xl leading-[1.8] text-ink-muted">{pair.first}</span>
                        </div>
                        <div className="flex-1 p-3.5 flex flex-col items-center justify-center bg-white">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-fuchsia-700 mb-1">{pair.secondLabel}</span>
                          <span lang="bo" className="font-tibetan font-normal text-2xl leading-[1.8] text-fuchsia-700">{pair.second}</span>
                        </div>
                      </div>
                      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] font-bold text-ink-light bg-white">
                        <span className="truncate">[{pair.read}] · <span className="text-ink">{pair.meaning}</span></span>
                        <Volume2 size={15} className="text-fuchsia-700 shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activePost === "sa" && (
              <div className="bg-white rounded-[1.5rem] border border-border-subtle shadow-sm flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 p-4 sm:p-5">
                <p className="text-[13px] font-bold leading-relaxed text-ink-light mb-4">Still written today to differentiate near-identical words. Pronunciation remains the same.</p>
                <div className="space-y-3">
                  {POST_SUFFIX_SA_PAIRS.map((pair) => (
                    <button
                      key={pair.first}
                      type="button"
                      onClick={() => openPostPairInspector(pair)}
                      className="w-full text-left bg-surface rounded-[1.25rem] border border-border-subtle overflow-hidden active:scale-[0.98] transition-transform shadow-xs"
                    >
                      <div className="flex divide-x divide-border-subtle border-b border-border-subtle">
                        <div className="flex-1 p-3.5 flex flex-col items-center justify-center bg-surface-muted">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">{pair.firstLabel}</span>
                          <span lang="bo" className="font-tibetan font-normal text-2xl leading-[1.8] text-ink-muted">{pair.first}</span>
                        </div>
                        <div className="flex-1 p-3.5 flex flex-col items-center justify-center bg-white">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-sky-700 mb-1">{pair.secondLabel}</span>
                          <span lang="bo" className="font-tibetan font-normal text-2xl leading-[1.8] text-sky-700">{pair.second}</span>
                        </div>
                      </div>
                      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] font-bold text-ink-light bg-white">
                        <span className="truncate">[{pair.read}] · <span className="text-ink">{pair.meaning}</span></span>
                        <Volume2 size={15} className="text-sky-700 shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 7: return <div className="pb-6"><QuizModule moduleId={6} title="Mastery Check · Post-Suffixes" questions={POST_SUFFIX_QUESTIONS} playAudio={playAudio} stopAudio={stopAudio} playingItem={playingItem} playErrorBeep={playErrorBeep} hideHeader={true} isUnlockTest={false} /></div>;

      case 8:
        return (
          <div className="space-y-4 pb-6">
            <p className="text-[15px] leading-relaxed text-ink/90 mb-4">Now that words can stretch to four horizontal letters, the eye needs a strategy to find the root.</p>
            {[
              { n: "1", rule: "If a letter carries a vowel, superscript, or subscript — it is the root.", words: ["དགེ་", "བཞི་", "འགྲོ་", "བསྒྲིམས་"] },
              { n: "2", rule: "Two bare letters (no vowel, super-/subscript) — the first is the root.", words: ["ཁང་", "ནད་", "ལམ་", "རབ་"] },
              { n: "3", rule: "Three bare letters — the middle is the root, unless the third is post-suffix ད / ས, in which case the first is the root.", words: ["གསལ་", "དཀར་", "ཁམས་", "གངས་"] },
              { n: "4", rule: "Four letters — the second is always the root.", words: ["མངགས་", "བདགས་", "དམངས་"] },
            ].map((r) => (
              <div key={r.n} className="bg-white rounded-[1.5rem] p-6 border border-border-subtle shadow-sm flex flex-col">
                <div className="inline-flex items-center gap-3 bg-brand-light/50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-brand-dark self-start rounded-full mb-5">
                  <span className="w-5 h-5 flex items-center justify-center rounded-full bg-brand text-white">{r.n}</span>
                  Rule {r.n}
                </div>
                <div className="flex flex-wrap items-center gap-2 font-tibetan text-3xl leading-normal text-ink mb-5">
                  {r.words.map((w) => (
                    <button key={w} onClick={() => playAudio(w)} className="bg-surface-muted rounded-[1.25rem] px-4 pt-3 pb-4 active:scale-95 transition-transform border border-border-subtle">{w}</button>
                  ))}
                </div>
                <p className="text-[13px] font-bold leading-relaxed text-ink-light pt-4 border-t border-border-subtle">{r.rule}</p>
              </div>
            ))}
          </div>
        );

      case 9: return <div className="pb-6"><QuizModule moduleId={6} title="Mastery Check · Root Letters" questions={ROOT_LETTER_QUESTIONS} playAudio={playAudio} stopAudio={stopAudio} playingItem={playingItem} playErrorBeep={playErrorBeep} hideHeader={true} isUnlockTest={false} /></div>;

      case 10: { // Vocab (With Suffix Filter Pills matching WebLesson6)
        const vocabSuffixes = SUFFIXES.filter(s => VOCAB.some(v => v.suffix === s.key));
        const filteredVocab = vocabFilter === "all" ? VOCAB : VOCAB.filter(v => v.suffix === vocabFilter);

        return (
          <div className="space-y-5 pb-6 flex flex-col">
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setVocabFilter("all")}
                className={`inline-flex items-center px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border rounded-full ${
                  vocabFilter === "all" ? "bg-ink text-white border-ink shadow-sm" : "bg-white text-ink-muted border-border-subtle hover:text-ink hover:bg-surface-muted active:scale-95"
                }`}
              >
                All {VOCAB.length}
              </button>
              {vocabSuffixes.map((s) => (
                <button 
                  key={s.key}
                  onClick={() => setVocabFilter(s.key)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all ${
                    vocabFilter === s.key ? "bg-ink text-white border-ink shadow-sm" : "bg-white text-ink-muted border-border-subtle hover:text-ink hover:bg-surface-muted active:scale-95"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.accent }} />
                  <span>Suffix <span className="font-tibetan text-sm normal-case">{s.head}</span></span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {filteredVocab.map((v) => {
                const s = SUFFIXES.find(x => x.key === v.suffix)!;
                return (
                  <button key={v.tib} onClick={() => playAudio(v.tib)} className="bg-white border border-border-subtle rounded-[1.5rem] p-5 flex flex-col items-center text-center shadow-sm active:scale-95 transition-transform relative overflow-hidden">
                    <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: s.accent }} />
                    <span className="text-[40px] mb-3">{v.emoji}</span>
                    <span className="font-tibetan text-4xl text-ink leading-none mb-2 pt-2">{v.tib}</span>
                    <span className="font-mono text-[11px] tracking-widest text-ink-muted font-bold uppercase mb-1">[{v.read}]</span>
                    <span className="text-[14px] font-bold text-ink">{v.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 11: return <div className="pb-6"><QuizModule moduleId={6} title="Mastery Check · Vocabulary" intro="Score 80% or higher to prove you know these words." data={VOCAB} playAudio={playAudio} stopAudio={stopAudio} playingItem={playingItem} playErrorBeep={playErrorBeep} hideHeader={true} isUnlockTest={false} /></div>;
      case 12: return <div className="pb-6"><PracticeSuite groups={practiceGroups} playAudio={playAudio} playingItem={playingItem} playErrorBeep={playErrorBeep} /></div>;
      case 13: return <div className="pb-6"><QuizModule moduleId={6} title="Final Assessment" intro="Score 80% or higher to unlock the next step." questions={finalQuizQuestions} playAudio={playAudio} stopAudio={stopAudio} playingItem={playingItem} playErrorBeep={playErrorBeep} isUnlockTest={true} hideHeader={true} nextLessonPath="/dashboard/lessons/7" onPass={() => markComplete(8, true)} /></div>;
    }
  };

  
  const stepTitles = [
    "Welcome to the Ten Suffixes",
    "What you'll learn",
    "What is a suffix?", 
    "Meet the ten suffixes", 
    "Mastery Check · Suffixes", 
    "When the vowel meets the suffix", 
    "The Post-suffixes", 
    "Mastery Check · Post-suffixes", 
    "How to recognize the root letter", 
    "Mastery Check · Root Letters", 
    "Vocabulary", 
    "Vocabulary Mastery", 
    "Practice & exercises", 
    "Final Mastery Check" 
  ];

  const stepTibetanTitles: (string | undefined)[] = [
    undefined,
    undefined,
    "རྗེས་འཇུག",
    "རྗེས་འཇུག་བཅུ།",
    "སྦྱོང་ཚན།",
    "དབྱངས་དང་རྗེས་འཇུག",
    "ཡང་འཇུག་གཉིས།",
    "སྦྱོང་ཚན།",
    "མིང་གཞི་ངོས་འཛིན།",
    "སྦྱོང་ཚན།",
    "ཚིག་གསར།",
    "ཚིག་གསར་སྦྱོང་ཚན།",
    "སྦྱོང་ཚན།",
    "རྒྱུགས་སྤྲོད།"
  ];

  return (
    <>
      <MobileStepPlayer
        currentStep={currentStep} totalSteps={totalSteps} onClose={handleClose} onContinue={handleNext}
        onPrevious={currentStep > 0 ? handlePrevious : undefined} unitContext={`Unit 6 · Step ${currentStep + 1} of ${totalSteps}`} 
        title={stepTitles[currentStep]} tibetanTitle={stepTibetanTitles[currentStep]} continueText={currentStep === totalSteps - 1 ? "Finish Unit" : "Continue"} hideContinue={currentStep === totalSteps - 1} 
      >
        {renderStepContent()}
      </MobileStepPlayer>

      {/* BOTTOM SHEET INSPECTOR */}
      {selectedSuffix && (
        <>
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-[110] transition-opacity" onClick={closeSuffixInspector}></div>
          <div className="fixed bottom-0 inset-x-0 bg-paper rounded-t-[2rem] z-[120] shadow-2xl pb-safe animate-in slide-in-from-bottom-full duration-300 max-h-[85vh] flex flex-col">
            
            <div className="shrink-0 p-6 pb-2 border-b border-border-subtle bg-white rounded-t-[2rem]">
              <div className="w-12 h-1.5 bg-ink/10 rounded-full mx-auto mb-6"></div>
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-16 h-16 rounded-[1.25rem] flex items-center justify-center font-tibetan text-[3rem] leading-none pt-2 shadow-sm" style={{ backgroundColor: `${selectedSuffix.accent}15`, color: selectedSuffix.accent }}>{selectedSuffix.head}</div>
  
                 <div>
                    <div className="font-serif text-2xl font-bold text-ink">Suffix {selectedSuffix.latin}</div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">{FAMILY_META[selectedSuffix.family as Family].label} · {selectedSuffix.reads}</div>
                 </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-6">
              <div className="space-y-3">
                <div className="bg-surface-muted rounded-[1.25rem] p-4 text-[14px] leading-relaxed text-ink/90 border border-border-subtle">{selectedSuffix.hint}</div>
                {selectedSuffix.note && (
                  <div className="flex items-start gap-3 bg-brand-light/50 px-4 py-3 rounded-[1.25rem] border border-amber-200">
                    <Info className="mt-0.5 size-5 shrink-0 text-brand" />
                    <span className="text-[13px] font-medium leading-relaxed text-ink-light">{selectedSuffix.note}</span>
                  </div>
                )}
                {selectedSuffix.vowelShift && (
                  <div className="flex items-start gap-3 bg-sky-50/50 px-4 py-3 rounded-[1.25rem] border border-sky-200">
                    <Sparkles className="mt-0.5 size-5 shrink-0 text-sky-500" />
                    <span className="text-[13px] font-medium leading-relaxed text-ink-light">{selectedSuffix.vowelShift}</span>
                  </div>
                )}
              </div>

              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted text-center pt-2">Examples & Spelling</div>
              <div className="space-y-3 pb-6">
                {selectedSuffix.examples.map((ex: SuffixExample) => (
                  <div key={ex.word} className="bg-white p-5 rounded-[1.5rem] border border-border-subtle shadow-sm">
                    {/* 1. Top: Large Final Syllable + Phonetics */}
                    <div className="flex items-center justify-center gap-4 mb-5">
                      <span className="font-tibetan text-[4rem] leading-none pt-2 text-ink" style={{ color: selectedSuffix.accent }}>{ex.word}</span>
                      <span className="font-mono text-2xl font-bold text-ink">[{ex.read}]</span>
                    </div>

                    {/* 2. Middle: Spelling Equation including = Final Syllable in matching font */}
                    <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                      <SpellingFormula parts={ex.parts} />
                      <span className="text-lg font-sans font-bold text-border-strong opacity-70 mt-1 mx-1">=</span>
                      <span className="flex items-center justify-center min-w-[28px] px-1">
                        <TibetanPart part={ex.word} />
                      </span>
                    </div>

                    {/* 3. Inverted Buttons: 1st Pronunciation, 2nd Spelling */}
                    <div className="flex gap-2">
                      <button onClick={() => playAudio(ex.word)} className="flex-1 py-3.5 bg-ink text-white font-bold rounded-full active:bg-ink-light transition-colors flex items-center justify-center gap-2 shadow-sm">
                        {playingItem === ex.word ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />}
                        <span className="text-xs">Pronunciation</span>
                      </button>
                      <button onClick={() => playAudio(ex.word + " spelling")} className="flex-1 py-3.5 bg-brand-light text-brand-dark font-bold rounded-full border border-brand/20 active:bg-brand/30 transition-colors flex items-center justify-center gap-2 shadow-sm">
                        {playingItem === (ex.word + " spelling") ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />} 
                        <span className="text-xs">Spelling</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="shrink-0 pt-4 bg-paper">
              <button onClick={closeSuffixInspector} className="w-full py-4 text-center font-bold text-ink hover:bg-ink/5 rounded-full transition-colors border border-border-strong">Close</button>
            </div>
          </div>
        </>
      )}

      {/* BOTTOM SHEET POP-UP CARD FOR VOWEL + SUFFIX */}
      {selectedVowelShift && (
        <>
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-[110] transition-opacity" onClick={closeVowelShiftInspector}></div>
          <div className="fixed bottom-0 inset-x-0 bg-paper rounded-t-[2rem] z-[120] shadow-2xl p-5 sm:p-6 pb-safe animate-in slide-in-from-bottom-full duration-300 max-h-[85vh] overflow-y-auto">
            <div className="w-12 h-1.5 bg-ink/10 rounded-full mx-auto mb-5"></div>

            <div className="flex flex-col mb-5 bg-white p-5 rounded-[1.5rem] border border-border-subtle shadow-sm">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted text-center mb-2">
                Base Vowel {selectedVowelShift.baseLabel} + Suffix {selectedVowelShift.suffixLatin}
              </div>

              <div className="flex items-center justify-center gap-4 mb-4">
                <span lang="bo" className="font-tibetan font-normal text-[3.5rem] leading-[1.8]" style={{ color: selectedVowelShift.accent }}>
                  {selectedVowelShift.word}
                </span>
                <span className="font-mono text-2xl font-bold text-ink">[{selectedVowelShift.read}]</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                <SpellingFormula parts={selectedVowelShift.parts} />
                <span className="text-lg font-sans font-bold text-border-strong opacity-70 mt-1 mx-1">=</span>
                <span className="flex items-center justify-center min-w-[28px] px-1">
                  <TibetanPart part={selectedVowelShift.word} />
                </span>
              </div>

              <div className="mx-auto w-fit px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest bg-surface-muted text-ink-light border border-border-subtle">
                {selectedVowelShift.note}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => playAudio(selectedVowelShift.word)}
                className="flex-1 min-h-[48px] py-3.5 px-3 bg-ink text-white font-bold rounded-full active:bg-ink-light transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {playingItem === selectedVowelShift.word ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />}
                <span className="text-sm">Pronunciation</span>
              </button>
              <button
                type="button"
                onClick={() => playAudio(`${selectedVowelShift.word} spelling`)}
                className="flex-1 min-h-[48px] py-3.5 px-3 bg-brand-light text-brand-dark font-bold rounded-full border border-brand/20 active:bg-brand/30 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {playingItem === `${selectedVowelShift.word} spelling` ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />}
                <span className="text-sm">Spelling</span>
              </button>
            </div>

            <button
              type="button"
              onClick={closeVowelShiftInspector}
              className="w-full min-h-[48px] mt-3 py-3.5 text-center font-bold text-ink hover:bg-ink/5 rounded-full transition-colors border border-border-strong"
            >
              Close
            </button>
          </div>
        </>
      )}

      {/* BOTTOM SHEET POP-UP CARD FOR POST-SUFFIX PAIRS */}
      {selectedPostPair && (
        <>
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-[110] transition-opacity" onClick={closePostPairInspector}></div>
          <div className="fixed bottom-0 inset-x-0 bg-paper rounded-t-[2rem] z-[120] shadow-2xl p-5 sm:p-6 pb-safe animate-in slide-in-from-bottom-full duration-300 max-h-[85vh] overflow-y-auto">
            <div className="w-12 h-1.5 bg-ink/10 rounded-full mx-auto mb-5"></div>

            <div className="bg-white p-5 rounded-[1.5rem] border border-border-subtle shadow-sm mb-5">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted text-center mb-3">
                Post-suffix {selectedPostPair.kind === "da" ? "ད (Historical)" : "ས (Still in use)"}
              </div>

              <div className="grid grid-cols-2 divide-x divide-border-subtle mb-4">
                <div className="flex flex-col items-center justify-center px-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">{selectedPostPair.firstLabel}</span>
                  <span lang="bo" className="font-tibetan font-normal text-[2.25rem] leading-[1.8] text-ink-muted">
                    {selectedPostPair.first}
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center px-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: selectedPostPair.accent }}>{selectedPostPair.secondLabel}</span>
                  <span lang="bo" className="font-tibetan font-normal text-[2.25rem] leading-[1.8]" style={{ color: selectedPostPair.accent }}>
                    {selectedPostPair.second}
                  </span>
                </div>
              </div>

              <div className="text-center border-t border-border-subtle pt-3">
                <span className="font-mono text-lg font-bold text-ink">[{selectedPostPair.read}]</span>
                <p className="text-sm font-bold text-ink-light mt-1">{selectedPostPair.meaning}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => playAudio(selectedPostPair.second)}
                className="w-full min-h-[48px] py-3.5 px-4 bg-ink text-white font-bold rounded-full active:bg-ink-light transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {playingItem === selectedPostPair.second ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />}
                <span className="text-sm">Pronunciation (same for both)</span>
              </button>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => playAudio(`${selectedPostPair.first} spelling`)}
                  className="flex-1 min-h-[48px] py-3 px-2 bg-brand-light text-brand-dark font-bold rounded-full border border-brand/20 active:bg-brand/30 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {playingItem === `${selectedPostPair.first} spelling` ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Volume2 size={16} className="shrink-0" />}
                  <span className="text-xs">Spell <span lang="bo" className="font-tibetan font-normal text-base leading-[1.8]">{selectedPostPair.first}</span></span>
                </button>
                <button
                  type="button"
                  onClick={() => playAudio(`${selectedPostPair.second} spelling`)}
                  className="flex-1 min-h-[48px] py-3 px-2 bg-brand-light text-brand-dark font-bold rounded-full border border-brand/20 active:bg-brand/30 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {playingItem === `${selectedPostPair.second} spelling` ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Volume2 size={16} className="shrink-0" />}
                  <span className="text-xs">Spell <span lang="bo" className="font-tibetan font-normal text-base leading-[1.8]">{selectedPostPair.second}</span></span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={closePostPairInspector}
              className="w-full min-h-[48px] mt-3 py-3.5 text-center font-bold text-ink hover:bg-ink/5 rounded-full transition-colors border border-border-strong"
            >
              Close
            </button>
          </div>
        </>
      )}
    </>
  );
}