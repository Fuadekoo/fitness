import type { Shape } from "./shape";

const en = {
  title: "Exercise demos",
  hint: "How each exercise is demonstrated during workouts.",
  auto: "Auto",
  autoHint: "Videos when your device and connection can play them smoothly, animations otherwise.",
  video: "Video",
  videoHint: "Short coach videos where available, animation for the rest.",
  animation: "Animation",
  animationHint: "Lightweight animations only. Uses the least data and battery.",
  usingVideo: "This device will play videos.",
  usingAnimation: "This device will show animations to keep things smooth.",
  available_one: "{count} exercise has a coach video so far.",
  available_other: "{count} exercises have coach videos so far.",
  noneYet: "Coach videos are being added. Until then every exercise uses an animation.",
  videoLabel: "Video demo: {name}",
};

const am: Shape<typeof en> = {
  title: "የእንቅስቃሴ ማሳያዎች",
  hint: "በልምምድ ወቅት እያንዳንዱ እንቅስቃሴ እንዴት እንደሚታይ።",
  auto: "ራስ-ሰር",
  autoHint: "መሣሪያዎና ኢንተርኔትዎ በደንብ ማጫወት ሲችሉ ቪዲዮ፣ ካልሆነ አኒሜሽን።",
  video: "ቪዲዮ",
  videoHint: "ባሉበት አጫጭር የአሰልጣኝ ቪዲዮዎች፣ ለሌሎቹ አኒሜሽን።",
  animation: "አኒሜሽን",
  animationHint: "ቀላል አኒሜሽኖች ብቻ። አነስተኛ ዳታና ባትሪ ይጠቀማል።",
  usingVideo: "ይህ መሣሪያ ቪዲዮዎችን ያጫውታል።",
  usingAnimation: "ፍጥነቱ እንዲጠበቅ ይህ መሣሪያ አኒሜሽኖችን ያሳያል።",
  available_one: "እስካሁን {count} እንቅስቃሴ የአሰልጣኝ ቪዲዮ አለው።",
  available_other: "እስካሁን {count} እንቅስቃሴዎች የአሰልጣኝ ቪዲዮ አላቸው።",
  noneYet: "የአሰልጣኝ ቪዲዮዎች እየተጨመሩ ነው። እስከዚያው ሁሉም እንቅስቃሴዎች በአኒሜሽን ይታያሉ።",
  videoLabel: "የቪዲዮ ማሳያ፦ {name}",
};

const messages = { en, am };
export default messages;
