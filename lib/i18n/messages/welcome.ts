import type { Shape } from "./shape";

const en = {
  nav: {
    home: "{name} home",
    sections: "Sections",
    features: "Features",
    install: "Install",
    openApp: "Open app",
    continueSetup: "Continue setup",
    getStarted: "Get started",
  },
  hero: {
    badge: "{name} · your personal coach",
    welcomeBack: "Welcome back,",
    titleLine1: "Train smart.",
    titleLine2: "Move daily.",
    body: "Landmark builds a plan around your goals and favorite sports, then guides you through every rep, rest and stretch, right from your phone.",
    continuePlan: "Continue to my plan",
    getStarted: "Get Started",
    howToInstall: "How to install",
    fine: "Free, no account needed. Your data stays on this device.",
    sportsCount: "17 sports",
    sportsCaption: "and fitness activities",
  },
  qr: {
    title: "Scan to open on your phone",
    body: "Point your camera at the code, then install Landmark from your browser.",
    localBefore: "This code points to ",
    localMiddle: ", which phones can't reach. Deploy the app or set ",
    localAfter: ".",
  },
  features: {
    label: "Features",
    plan: {
      title: "A plan built for you",
      text: "Tell us your goals, sports and schedule. We match workouts to you.",
    },
    coach: {
      title: "Guided like a coach",
      text: "Timers, reps, rest and clear cues for every exercise.",
    },
    progress: {
      title: "See your progress",
      text: "Streaks, weekly minutes and a calendar of every session.",
    },
    offline: {
      title: "Works offline",
      text: "Install it and train anywhere, even without signal.",
    },
  },
  install: {
    label: "Install the app",
    title: "Put Landmark on your phone",
    body: "Landmark is a Progressive Web App. Install it from your browser in seconds, with no app store needed. It opens full screen like a native app. Prefer not to? Everything works in the browser too.",
    continueBrowser: "Continue in browser",
  },
};

const am: Shape<typeof en> = {
  nav: {
    home: "{name} መነሻ",
    sections: "ክፍሎች",
    features: "ባህሪያት",
    install: "ጫን",
    openApp: "መተግበሪያውን ክፈት",
    continueSetup: "ማዋቀሩን ይቀጥሉ",
    getStarted: "ይጀምሩ",
  },
  hero: {
    badge: "{name} · የግል አሰልጣኝዎ",
    welcomeBack: "እንኳን በደህና ተመለሱ፣",
    titleLine1: "በብልሃት ይሰልጥኑ።",
    titleLine2: "በየቀኑ ይንቀሳቀሱ።",
    body: "ላንድማርክ በግቦችዎና በሚወዷቸው ስፖርቶች ዙሪያ እቅድ ያዘጋጃል፤ ከዚያም እያንዳንዱን ድግግሞሽ፣ እረፍትና መለጠጥ ከስልክዎ ሆነው እንዲያከናውኑ ይመራዎታል።",
    continuePlan: "ወደ እቅዴ ቀጥል",
    getStarted: "ይጀምሩ",
    howToInstall: "እንዴት እንደሚጫን",
    fine: "ነፃ ነው፤ መለያ አያስፈልግም። መረጃዎ በዚሁ መሣሪያ ላይ ይቀመጣል።",
    sportsCount: "17 ስፖርቶች",
    sportsCaption: "እና የአካል ብቃት እንቅስቃሴዎች",
  },
  qr: {
    title: "በስልክዎ ለመክፈት ይቃኙ",
    body: "ካሜራዎን ወደ ኮዱ ያዙሩ፤ ከዚያም ላንድማርክን ከአሳሽዎ ይጫኑ።",
    localBefore: "ይህ ኮድ የሚያመለክተው ",
    localMiddle: " ነው፤ ስልኮች ሊደርሱበት አይችሉም። መተግበሪያውን ያሰማሩ ወይም ",
    localAfter: " ያዘጋጁ።",
  },
  features: {
    label: "ባህሪያት",
    plan: {
      title: "ለእርስዎ የተዘጋጀ እቅድ",
      text: "ግቦችዎን፣ ስፖርቶችዎንና መርሐግብርዎን ይንገሩን። ለእርስዎ የሚስማሙ ልምምዶችን እናዘጋጃለን።",
    },
    coach: {
      title: "እንደ አሰልጣኝ የሚመራ",
      text: "ለእያንዳንዱ እንቅስቃሴ ሰዓት ቆጣሪ፣ ድግግሞሽ፣ እረፍትና ግልጽ መመሪያዎች።",
    },
    progress: {
      title: "እድገትዎን ይመልከቱ",
      text: "ተከታታይ ቀናት፣ ሳምንታዊ ደቂቃዎችና የእያንዳንዱ ልምምድ የቀን መቁጠሪያ።",
    },
    offline: {
      title: "ያለ ኢንተርኔት ይሠራል",
      text: "ይጫኑትና ኔትወርክ በሌለበትም ቦታ ሁሉ ይሰልጥኑ።",
    },
  },
  install: {
    label: "መተግበሪያውን ይጫኑ",
    title: "ላንድማርክን በስልክዎ ላይ ይጫኑ",
    body: "ላንድማርክ ፕሮግረሲቭ ዌብ አፕ (PWA) ነው። ያለ አፕ ስቶር በሰከንዶች ውስጥ ከአሳሽዎ ይጫኑት። እንደ መደበኛ መተግበሪያ ሙሉ ስክሪን ይከፈታል። መጫን አይፈልጉም? ሁሉም ነገር በአሳሹም ይሠራል።",
    continueBrowser: "በአሳሽ ይቀጥሉ",
  },
};

const messages = { en, am };
export default messages;
