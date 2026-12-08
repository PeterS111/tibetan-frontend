const fs = require("fs");
const path = require("path");

const soundsDir = path.join(__dirname, "public", "sounds");
if (!fs.existsSync(soundsDir)) {
  console.error("❌ ERROR: Could not find public/sounds/");
  process.exit(1);
}

function read(rel) {
  return fs.readFileSync(path.join(__dirname, rel), "utf8");
}

function checkLocalSet(label, files) {
  const missing = [];
  for (const rel of files) {
    const clean = rel.replace(/^\/+/, "").replace(/^sounds\//, "");
    const full = path.join(soundsDir, clean);
    if (!fs.existsSync(full)) missing.push(clean);
  }
  console.log(
    `${missing.length === 0 ? "✅" : "❌"} ${label.padEnd(28)}: ${files.size - missing.length}/${files.size} local files present`
  );
  if (missing.length > 0) {
    missing.slice(0, 15).forEach((m, i) => console.log(`   ${i + 1}. Missing: ${m}`));
    if (missing.length > 15) console.log(`   ... and ${missing.length - 15} more`);
  }
  return missing.length;
}

// 1. audioMap.ts (.wav & .mp3, ignoring __placeholder__/)
const audioMapSrc = read("app/data/audioMap.ts");
const audioMapFiles = new Set();
let m;
const audioMapRe = /:\s*"([^"]+\.(?:wav|mp3))"/gi;
while ((m = audioMapRe.exec(audioMapSrc)) !== null) {
  const val = m[1].trim();
  if (!val.startsWith("__placeholder__/")) audioMapFiles.add(val);
}

// 2. phrases.ts (PHRASE_AUDIO_MAP)
const phrasesSrc = read("app/data/phrases.ts");
const phraseBlock = phrasesSrc.match(/PHRASE_AUDIO_MAP[\s\S]*?\{([\s\S]*?)\};/);
const phraseFiles = new Set();
if (phraseBlock) {
  const pRe = /:\s*"([^"]+\.(?:wav|mp3))"/gi;
  while ((m = pRe.exec(phraseBlock[1])) !== null) phraseFiles.add(m[1].trim());
}

// 3. storyLessons.ts (STORY_VOCAB_AUDIO_MAP)
const lessonsSrc = read("app/data/storyLessons.ts");
const vocabBlock = lessonsSrc.match(/STORY_VOCAB_AUDIO_MAP[\s\S]*?\{([\s\S]*?)\};/);
const vocabFiles = new Set();
if (vocabBlock) {
  const vRe = /:\s*"([^"]+\.(?:wav|mp3))"/gi;
  while ((m = vRe.exec(vocabBlock[1])) !== null) vocabFiles.add(m[1].trim());
}

// 4. culturalListAudio.ts (CULTURAL_LIST_AUDIO_MAP — local vs remote CDN)
const listAudioSrc = read("app/data/culturalListAudio.ts");
const listAudioBlock = listAudioSrc.match(/CULTURAL_LIST_AUDIO_MAP[\s\S]*?\{([\s\S]*?)\};/);
const listAudioLocal = new Set();
const listAudioCdn = new Set();
if (listAudioBlock) {
  const lRe = /:\s*"([^"]+\.(?:wav|mp3))"/gi;
  while ((m = lRe.exec(listAudioBlock[1])) !== null) {
    const val = m[1].trim();
    if (/^https?:\/\//i.test(val)) listAudioCdn.add(val);
    else listAudioLocal.add(val);
  }
}

// 5. stories.ts (STORY_AUDIO_MAP — local vs remote CDN)
const storiesSrc = read("app/data/stories.ts");
const storyBlock = storiesSrc.match(/STORY_AUDIO_MAP[\s\S]*?\{([\s\S]*?)\};/);
const storyLocal = new Set();
const storyCdn = new Set();
if (storyBlock) {
  const sRe = /(?:tibetan|english)\s*:\s*"([^"]+)"/g;
  while ((m = sRe.exec(storyBlock[1])) !== null) {
    const val = m[1].trim();
    if (/^https?:\/\//i.test(val)) storyCdn.add(val);
    else storyLocal.add(val);
  }
}

console.log("=========================================================");
console.log("🎵 LOPLAO FULL AUDIO AUDIT (.wav + .mp3 + CDN)");
console.log("=========================================================");

let totalMissing = 0;
totalMissing += checkLocalSet("Alphabet & Lessons (audioMap)", audioMapFiles);
totalMissing += checkLocalSet("Spoken Phrases (phrases.ts)", phraseFiles);
totalMissing += checkLocalSet("Story Vocab (storyLessons)", vocabFiles);
if (listAudioLocal.size > 0) {
  totalMissing += checkLocalSet("Treasury of Lists (lists)", listAudioLocal);
}
if (listAudioCdn.size > 0) {
  console.log(`☁️  Lists CDN (Supabase)        : ${listAudioCdn.size} remote MP3 URL(s) configured`);
}
if (storyLocal.size > 0) {
  totalMissing += checkLocalSet("Stories Local (stories.ts)", storyLocal);
}
console.log(`☁️  ${"Stories CDN (Supabase)".padEnd(28)}: ${storyCdn.size} remote MP3 URL(s) configured`);
console.log("=========================================================");

if (totalMissing === 0) {
  console.log("✅ SUCCESS! Every single local audio file is present and verified.");
} else {
  console.log(`❌ WARNING: ${totalMissing} local audio file(s) missing.`);
  process.exitCode = 1;
}
