import type { Shape } from "./shape";

const en = {
  eyebrow: "Profile",
  title: "You",
  settings: "Settings",
  editName: "Edit name",
  edit: "Edit",
  editLabel: "Edit {label}",
  noLevel: "No level set",
  workouts_one: "{count} workout",
  workouts_other: "{count} workouts",
  minutesShort: "{count} min",
  memberSince: "Member since {date}",
  trainingPreferences: "Training preferences",
  rows: {
    goals: "Fitness goals",
    sports: "Sports preferences",
    level: "Fitness level",
    availability: "Weekly availability",
  },
  daysPerWeek_one: "{count} day a week",
  daysPerWeek_other: "{count} days a week",
  minPerSession: "{count} min per session",
  noDays: "No days chosen",
  listSeparator: ", ",
  allSettings: "All settings: install app, share, about",
  updated: "Profile updated",
  dialog: {
    titles: {
      name: "Edit name",
      goals: "Fitness goals",
      sports: "Sports & activities",
      level: "Fitness level",
      availability: "Weekly availability",
    },
    descriptions: {
      name: "This is how Landmark greets you.",
      goals: "Pick as many as you like.",
      sports: "Your favorites shape your recommendations.",
      level: "We use this to match workout difficulty.",
      availability: "We plan your week around these days.",
    },
    yourName: "Your name",
  },
};

const am: Shape<typeof en> = {
  eyebrow: "መገለጫ",
  title: "እርስዎ",
  settings: "ቅንብሮች",
  editName: "ስም አስተካክል",
  edit: "አስተካክል",
  editLabel: "{label} አስተካክል",
  noLevel: "ደረጃ አልተመረጠም",
  workouts_one: "{count} ልምምድ",
  workouts_other: "{count} ልምምዶች",
  minutesShort: "{count} ደቂቃ",
  memberSince: "አባል ከሆኑበት ጊዜ ጀምሮ፦ {date}",
  trainingPreferences: "የልምምድ ምርጫዎች",
  rows: {
    goals: "የአካል ብቃት ግቦች",
    sports: "የስፖርት ምርጫዎች",
    level: "የአካል ብቃት ደረጃ",
    availability: "ሳምንታዊ የልምምድ ቀናት",
  },
  daysPerWeek_one: "በሳምንት {count} ቀን",
  daysPerWeek_other: "በሳምንት {count} ቀናት",
  minPerSession: "በአንድ ልምምድ {count} ደቂቃ",
  noDays: "ምንም ቀን አልተመረጠም",
  listSeparator: "፣ ",
  allSettings: "ሁሉም ቅንብሮች፦ መተግበሪያ መጫን፣ ማጋራት፣ ስለ መተግበሪያው",
  updated: "መገለጫዎ ተዘምኗል",
  dialog: {
    titles: {
      name: "ስም አስተካክል",
      goals: "የአካል ብቃት ግቦች",
      sports: "ስፖርቶችና እንቅስቃሴዎች",
      level: "የአካል ብቃት ደረጃ",
      availability: "ሳምንታዊ የልምምድ ቀናት",
    },
    descriptions: {
      name: "ላንድማርክ በዚህ ስም ሰላምታ ያቀርብልዎታል።",
      goals: "የፈለጉትን ያህል ይምረጡ።",
      sports: "የሚወዷቸው ስፖርቶች ምክሮቻችንን ይቀርጻሉ።",
      level: "የልምምዱን ክብደት ከአቅምዎ ጋር ለማመጣጠን እንጠቀምበታለን።",
      availability: "ሳምንትዎን በእነዚህ ቀናት ዙሪያ እናቅዳለን።",
    },
    yourName: "ስምዎ",
  },
};

const messages = { en, am };
export default messages;
