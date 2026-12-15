import type { Shape } from "./shape";

const en = {
  steps: {
    today: {
      title: "Today's workout",
      body: "Each day your plan picks a session for you. Tap Start workout and the coach guides every exercise with timers, rep counts, rest and sound cues.",
    },
    stats: {
      title: "Your numbers",
      body: "Completed workouts, active minutes and your streak update automatically each time you finish a session.",
    },
    mainNav: {
      title: "Getting around",
      body: "Move between Home, Explore, Workouts and Progress from here. It's always within reach.",
    },
    quickControls: {
      title: "Quick controls",
      body: "Turn sound cues on or off, switch between light and dark, and open your account menu for profile, settings and this tour.",
    },
    explore: {
      title: "Explore 17 sports",
      body: "Search or filter by category. Open any sport to see its benefits, the equipment you need and workouts that train it.",
    },
    workouts: {
      title: "The workout library",
      body: "Filter guided sessions by level, length or your own activities. Open one to preview every exercise before you start.",
    },
    progressChart: {
      title: "Track your activity",
      body: "Your active minutes by week, by the last 8 weeks or by month. Everything here comes from workouts you complete.",
    },
    progressCalendar: {
      title: "Calendar & streaks",
      body: "Every training day gets marked. Keep the chain going to grow your streak and unlock achievements.",
    },
    profile: {
      title: "Your training plan",
      body: "Change your goals, sports, level and schedule any time. Your daily recommendations adapt straight away.",
    },
    settings: {
      title: "Make it yours",
      body: "Set the sound volume and choose a dark, light or system theme.",
    },
    install: {
      title: "Install Landmark",
      body: "Add the app to your home screen for one-tap, full-screen training that keeps working offline.",
    },
    data: {
      title: "Your data stays here",
      body: "Everything is saved on this device only. Export a backup whenever you like, or reset to start fresh.",
    },
  },
  offer: {
    title: "Welcome, {name}",
    description: "Want a quick guided tour? We'll show you around the whole app in about a minute.",
    workouts: "Workouts",
    sports: "Sports",
    progress: "Progress",
    start: "Yes, show me around",
    skip: "Skip, I'll explore myself",
  },
  finish: {
    title: "You're all set, {name}",
    body: "That's the whole app. Your first step: today's {workout}. You can replay this tour from Settings any time.",
    startToday: "Start today's workout",
    later: "I'll look around first",
  },
  stepper: {
    stepOf: "Step {current} of {total}",
    skipTour: "Skip tour",
  },
  toast: {
    skippedOffer: "No problem, explore at your own pace.",
    closed: "Tour closed.",
    replay: "You can replay the tour any time from Settings.",
  },
  banner: {
    title: "New here? Take the 1-minute tour",
    body: "We'll guide you through workouts, sports, progress and settings, step by step.",
    start: "Start the tour",
    hide: "Hide the tour invitation",
  },
};

const am: Shape<typeof en> = {
  steps: {
    today: {
      title: "የዛሬው ልምምድ",
      body: "እቅድዎ በየቀኑ አንድ ልምምድ ይመርጥልዎታል። ልምምዱን ለመጀመር ቁልፉን ይንኩ፤ አሰልጣኙ እያንዳንዱን እንቅስቃሴ በሰዓት ቆጣሪ፣ በድግግሞሽ ቆጠራ፣ በእረፍትና በድምፅ ምልክቶች ይመራዎታል።",
    },
    stats: {
      title: "የእርስዎ ቁጥሮች",
      body: "የተጠናቀቁ ልምምዶች፣ ንቁ ደቂቃዎችና ተከታታይ ቀናትዎ ልምምድ በጨረሱ ቁጥር በራሳቸው ይዘምናሉ።",
    },
    mainNav: {
      title: "በመተግበሪያው መዘዋወር",
      body: "ከዚህ ሆነው በመነሻ፣ ያስሱ፣ ልምምዶች እና እድገት መካከል ይዘዋወሩ። ሁልጊዜም በቅርብ ይገኛል።",
    },
    quickControls: {
      title: "ፈጣን መቆጣጠሪያዎች",
      body: "የድምፅ ምልክቶችን ያብሩ ወይም ያጥፉ፣ ብሩህና ጨለማ ገጽታ ይቀያይሩ፣ እንዲሁም ለመገለጫ፣ ለቅንብሮችና ለዚህ መመሪያ የመለያ ምናሌዎን ይክፈቱ።",
    },
    explore: {
      title: "17 ስፖርቶችን ያስሱ",
      body: "ይፈልጉ ወይም በምድብ ያጣሩ። ጥቅሞቹን፣ የሚያስፈልጉትን መሣሪያዎችና የሚያሰለጥኑትን ልምምዶች ለማየት ማንኛውንም ስፖርት ይክፈቱ።",
    },
    workouts: {
      title: "የልምምድ ቤተ-መጽሐፍት",
      body: "የሚመሩ ልምምዶችን በደረጃ፣ በርዝመት ወይም በመረጧቸው ስፖርቶች ያጣሩ። ከመጀመርዎ በፊት እያንዳንዱን እንቅስቃሴ ለማየት አንዱን ይክፈቱ።",
    },
    progressChart: {
      title: "እንቅስቃሴዎን ይከታተሉ",
      body: "ንቁ ደቂቃዎችዎ በሳምንት፣ ባለፉት 8 ሳምንታት ወይም በወር። እዚህ ያለው ሁሉ ከሚያጠናቅቋቸው ልምምዶች የመጣ ነው።",
    },
    progressCalendar: {
      title: "ቀን መቁጠሪያና ተከታታይ ቀናት",
      body: "እያንዳንዱ የልምምድ ቀን ምልክት ይደረግበታል። ተከታታይ ቀናትዎን ለማሳደግና ሽልማቶችን ለመክፈት ሰንሰለቱን አያቋርጡ።",
    },
    profile: {
      title: "የልምምድ እቅድዎ",
      body: "ግቦችዎን፣ ስፖርቶችዎን፣ ደረጃዎንና መርሐ ግብርዎን በማንኛውም ጊዜ ይቀይሩ። የዕለት ምክሮችዎ ወዲያውኑ ይስተካከላሉ።",
    },
    settings: {
      title: "የራስዎ ያድርጉት",
      body: "የድምፅ መጠኑን ያስተካክሉ፤ ጨለማ፣ ብሩህ ወይም የሲስተም ገጽታ ይምረጡ።",
    },
    install: {
      title: "ላንድማርክን ይጫኑ",
      body: "በአንድ ንክኪ የሚከፈት፣ ሙሉ ገጽና ያለ ኢንተርኔት የሚሰራ ልምምድ ለማግኘት መተግበሪያውን ወደ መነሻ ስክሪንዎ ያክሉ።",
    },
    data: {
      title: "መረጃዎ እዚሁ ይቀመጣል",
      body: "ሁሉም ነገር የሚቀመጠው በዚህ መሣሪያ ላይ ብቻ ነው። በፈለጉ ጊዜ ምትኬ ያውጡ፣ ወይም ከአዲስ ለመጀመር ዳግም ያስጀምሩ።",
    },
  },
  offer: {
    title: "እንኳን ደህና መጡ፣ {name}",
    description: "አጭር የመተግበሪያ መመሪያ ይፈልጋሉ? መተግበሪያውን በሙሉ በአንድ ደቂቃ ገደማ እናስጎበኝዎታለን።",
    workouts: "ልምምዶች",
    sports: "ስፖርቶች",
    progress: "እድገት",
    start: "አዎ፣ አስጎብኙኝ",
    skip: "ዝለል፣ ራሴ አስሳለሁ",
  },
  finish: {
    title: "ሁሉም ዝግጁ ነው፣ {name}",
    body: "መተግበሪያው ይኸው ነው። የመጀመሪያ እርምጃዎ፦ የዛሬው {workout}። ይህን መመሪያ በማንኛውም ጊዜ ከቅንብሮች እንደገና ማየት ይችላሉ።",
    startToday: "የዛሬውን ልምምድ ጀምር",
    later: "መጀመሪያ ዙሪያውን ልመልከት",
  },
  stepper: {
    stepOf: "እርምጃ {current} ከ{total}",
    skipTour: "መመሪያውን ዝለል",
  },
  toast: {
    skippedOffer: "ችግር የለም፣ በራስዎ ፍጥነት ያስሱ።",
    closed: "መመሪያው ተዘግቷል።",
    replay: "መመሪያውን በማንኛውም ጊዜ ከቅንብሮች እንደገና ማየት ይችላሉ።",
  },
  banner: {
    title: "አዲስ ነዎት? የ1 ደቂቃ መመሪያውን ይመልከቱ",
    body: "ልምምዶችን፣ ስፖርቶችን፣ እድገትንና ቅንብሮችን ደረጃ በደረጃ እናሳይዎታለን።",
    start: "መመሪያውን ጀምር",
    hide: "የመመሪያ ግብዣውን ደብቅ",
  },
};

const messages = { en, am };
export default messages;
