import type { Shape } from "./shape";

/** Labels for goals, levels, weekdays and activity categories. */
const en = {
  goals: {
    "lose-weight": {
      label: "Lose weight",
      description:
        "Burn more energy with consistent cardio and full-body work.",
    },
    "build-muscle": {
      label: "Build muscle",
      description: "Progressive resistance training to add lean muscle.",
    },
    "improve-strength": {
      label: "Improve strength",
      description: "Lift, push and pull more with focused strength work.",
    },
    "improve-endurance": {
      label: "Improve endurance",
      description: "Go longer with a stronger heart and lungs.",
    },
    "increase-flexibility": {
      label: "Increase flexibility",
      description: "Move freely with mobility, stretching and yoga.",
    },
    "maintain-fitness": {
      label: "Maintain fitness",
      description: "Keep the level you have with balanced weekly training.",
    },
    "overall-health": {
      label: "Improve overall health",
      description: "Feel better day to day: energy, sleep and mood.",
    },
  },
  levels: {
    beginner: {
      label: "Beginner",
      description: "New to training or returning after a long break.",
      detail: "Shorter sessions, simple movements and more rest.",
    },
    intermediate: {
      label: "Intermediate",
      description: "You train 2–3 times a week and know the basics.",
      detail: "Moderate intensity, more volume and less rest.",
    },
    advanced: {
      label: "Advanced",
      description: "You train consistently and want a real challenge.",
      detail: "High intensity, complex movements and short rest.",
    },
  },
  weekdays: {
    mon: {
      short: "Mon",
      long: "Monday",
    },
    tue: {
      short: "Tue",
      long: "Tuesday",
    },
    wed: {
      short: "Wed",
      long: "Wednesday",
    },
    thu: {
      short: "Thu",
      long: "Thursday",
    },
    fri: {
      short: "Fri",
      long: "Friday",
    },
    sat: {
      short: "Sat",
      long: "Saturday",
    },
    sun: {
      short: "Sun",
      long: "Sunday",
    },
  },
  categories: {
    strength: "Strength",
    cardio: "Cardio",
    sports: "Sports",
    "mind-body": "Mind & Body",
    outdoor: "Outdoor",
  },
};

const am: Shape<typeof en> = {
  goals: {
    "lose-weight": {
      label: "ክብደት መቀነስ",
      description: "በቋሚ የካርዲዮና የሙሉ ሰውነት ልምምድ ተጨማሪ ኃይል ያቃጥሉ።",
    },
    "build-muscle": {
      label: "ጡንቻ መገንባት",
      description: "ቀስ በቀስ እየጨመረ በሚሄድ የክብደት ልምምድ ጡንቻ ያዳብሩ።",
    },
    "improve-strength": {
      label: "ጥንካሬ ማሳደግ",
      description: "ባተኮረ የጥንካሬ ልምምድ የበለጠ ያንሱ፣ ይግፉና ይሳቡ።",
    },
    "improve-endurance": {
      label: "ጽናት ማሳደግ",
      description: "በጠነከረ ልብና ሳንባ ረዘም ላለ ጊዜ ይቆዩ።",
    },
    "increase-flexibility": {
      label: "ተለዋዋጭነት መጨመር",
      description: "በመለጠጥ፣ በእንቅስቃሴ ልምምድና በዮጋ በነጻነት ይንቀሳቀሱ።",
    },
    "maintain-fitness": {
      label: "የአካል ብቃትን መጠበቅ",
      description: "በተመጣጠነ ሳምንታዊ ልምምድ ያለዎትን ደረጃ ይጠብቁ።",
    },
    "overall-health": {
      label: "አጠቃላይ ጤናን ማሻሻል",
      description: "በየቀኑ የተሻለ ስሜት፦ ጉልበት፣ እንቅልፍና መንፈስ።",
    },
  },
  levels: {
    beginner: {
      label: "ጀማሪ",
      description: "ለልምምድ አዲስ ወይም ከረጅም እረፍት በኋላ የሚመለሱ።",
      detail: "አጠር ያሉ ክፍለ ጊዜዎች፣ ቀላል እንቅስቃሴዎችና ተጨማሪ እረፍት።",
    },
    intermediate: {
      label: "መካከለኛ",
      description: "በሳምንት 2–3 ጊዜ ይለማመዳሉ፤ መሠረታዊውን ያውቃሉ።",
      detail: "መካከለኛ ጥንካሬ፣ ተጨማሪ መጠንና አነስተኛ እረፍት።",
    },
    advanced: {
      label: "የላቀ",
      description: "በቋሚነት ይለማመዳሉ፤ እውነተኛ ፈተና ይፈልጋሉ።",
      detail: "ከፍተኛ ጥንካሬ፣ ውስብስብ እንቅስቃሴዎችና አጭር እረፍት።",
    },
  },
  weekdays: {
    mon: {
      short: "ሰኞ",
      long: "ሰኞ",
    },
    tue: {
      short: "ማክሰ",
      long: "ማክሰኞ",
    },
    wed: {
      short: "ረቡዕ",
      long: "ረቡዕ",
    },
    thu: {
      short: "ሐሙስ",
      long: "ሐሙስ",
    },
    fri: {
      short: "ዓርብ",
      long: "ዓርብ",
    },
    sat: {
      short: "ቅዳሜ",
      long: "ቅዳሜ",
    },
    sun: {
      short: "እሑድ",
      long: "እሑድ",
    },
  },
  categories: {
    strength: "ጥንካሬ",
    cardio: "ካርዲዮ",
    sports: "ስፖርት",
    "mind-body": "አእምሮና አካል",
    outdoor: "ከቤት ውጭ",
  },
};

const messages = { en, am };
export default messages;
