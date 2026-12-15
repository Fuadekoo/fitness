import type { Shape } from "./shape";

const en = {
  steps: {
    name: {
      title: "What should we call you?",
      subtitle: "Your name personalizes your plan. It stays on this device.",
    },
    goals: {
      title: "What do you want to achieve?",
      subtitle: "Pick as many as you like.",
    },
    sports: {
      title: "What do you love to do?",
      subtitle: "Choose the sports and activities you enjoy.",
    },
    level: {
      title: "Where are you starting?",
      subtitle: "Be honest; we'll adjust as you progress.",
    },
    availability: {
      title: "When can you train?",
      subtitle: "We'll plan around your week.",
    },
  },
  header: {
    previous: "Previous step",
    progress: "Step {step} of {total}",
  },
  eyebrow: {
    start: "Let's get started",
    hi: "Hi {name}",
  },
  name: {
    label: "Your name",
    placeholder: "Your first name",
    greetingBefore: "Nice to meet you, ",
    greetingAfter: "! Let's build your plan.",
  },
  errors: {
    empty: "Please enter your name.",
    tooShort: "Your name needs at least {min} characters.",
    tooLong: "Please keep it under {max} characters.",
    invalid: "Use letters only (spaces, ' and - are fine).",
  },
  hints: {
    goals: "Select at least one goal",
    sports: "Select at least one activity",
    level: "Choose your level",
    days_one: "Pick {count} workout day",
    days_other: "Pick {count} workout days",
  },
  footer: {
    finishSetup: "Finish setup",
    startJourney: "Start My Fitness Journey",
    editAnswers: "Edit my answers",
  },
  summary: {
    welcomeBefore: "Welcome, ",
    welcomeAfter: "!",
    journey: "Your fitness journey starts today.",
    goals: "Goals",
    activities: "Activities",
    level: "Level",
    schedule: "Schedule",
    scheduleValue: "{days}× {minutes} min",
  },
  pickers: {
    goals: "Fitness goals",
    sports: "Sports and activities",
    level: "Fitness level",
    daysQuestion: "How many days per week can you exercise?",
    fewerDays: "Fewer days",
    moreDays: "More days",
    perWeek_one: "day / week",
    perWeek_other: "days / week",
    minutesQuestion: "How many minutes per session?",
    minutesLabel: "Minutes per session",
    preferredDays: "Preferred workout days",
    pickMore_one: "Pick {count} more day.",
    pickMore_other: "Pick {count} more days.",
    allSet: "All set. Tap a selected day to change it.",
  },
};

const am: Shape<typeof en> = {
  steps: {
    name: {
      title: "በምን ስም እንጥራዎ?",
      subtitle: "ስምዎ እቅድዎን ለእርስዎ ያስማማል። በዚሁ መሣሪያ ላይ ብቻ ይቀመጣል።",
    },
    goals: {
      title: "ምን ማሳካት ይፈልጋሉ?",
      subtitle: "የፈለጉትን ያህል ይምረጡ።",
    },
    sports: {
      title: "ምን ማድረግ ይወዳሉ?",
      subtitle: "የሚወዷቸውን ስፖርቶችና እንቅስቃሴዎች ይምረጡ።",
    },
    level: {
      title: "ከየት ይጀምራሉ?",
      subtitle: "በእውነት ይመልሱ፤ እየገፉ ሲሄዱ እናስተካክላለን።",
    },
    availability: {
      title: "መቼ መሰልጠን ይችላሉ?",
      subtitle: "እቅዱን በሳምንትዎ ዙሪያ እናዘጋጃለን።",
    },
  },
  header: {
    previous: "ቀዳሚ ደረጃ",
    progress: "ደረጃ {step} ከ{total}",
  },
  eyebrow: {
    start: "እንጀምር",
    hi: "ሰላም {name}",
  },
  name: {
    label: "ስምዎ",
    placeholder: "የመጀመሪያ ስምዎ",
    greetingBefore: "ስለተዋወቅን ደስ ብሎናል፣ ",
    greetingAfter: "! እቅድዎን እናዘጋጅ።",
  },
  errors: {
    empty: "እባክዎ ስምዎን ያስገቡ።",
    tooShort: "ስምዎ ቢያንስ {min} ፊደላት ሊኖሩት ይገባል።",
    tooLong: "እባክዎ ከ{max} ፊደላት በታች ያድርጉት።",
    invalid: "ፊደላትን ብቻ ይጠቀሙ (ክፍተት፣ ' እና - ይፈቀዳሉ)።",
  },
  hints: {
    goals: "ቢያንስ አንድ ግብ ይምረጡ",
    sports: "ቢያንስ አንድ እንቅስቃሴ ይምረጡ",
    level: "ደረጃዎን ይምረጡ",
    days_one: "{count} የልምምድ ቀን ይምረጡ",
    days_other: "{count} የልምምድ ቀናት ይምረጡ",
  },
  footer: {
    finishSetup: "ማዋቀሩን ጨርስ",
    startJourney: "የአካል ብቃት ጉዞዬን ጀምር",
    editAnswers: "መልሶቼን አስተካክል",
  },
  summary: {
    welcomeBefore: "እንኳን ደህና መጡ፣ ",
    welcomeAfter: "!",
    journey: "የአካል ብቃት ጉዞዎ ዛሬ ይጀምራል።",
    goals: "ግቦች",
    activities: "እንቅስቃሴዎች",
    level: "ደረጃ",
    schedule: "መርሐግብር",
    scheduleValue: "{days}× {minutes} ደቂቃ",
  },
  pickers: {
    goals: "የአካል ብቃት ግቦች",
    sports: "ስፖርቶችና እንቅስቃሴዎች",
    level: "የአካል ብቃት ደረጃ",
    daysQuestion: "በሳምንት ስንት ቀን ልምምድ መሥራት ይችላሉ?",
    fewerDays: "ቀናት ቀንስ",
    moreDays: "ቀናት ጨምር",
    perWeek_one: "ቀን / በሳምንት",
    perWeek_other: "ቀናት / በሳምንት",
    minutesQuestion: "በእያንዳንዱ ልምምድ ስንት ደቂቃ?",
    minutesLabel: "ደቂቃዎች በአንድ ልምምድ",
    preferredDays: "የሚመርጧቸው የልምምድ ቀናት",
    pickMore_one: "ተጨማሪ {count} ቀን ይምረጡ።",
    pickMore_other: "ተጨማሪ {count} ቀናት ይምረጡ።",
    allSet: "ተጠናቋል። ለመቀየር የተመረጠ ቀንን ይንኩ።",
  },
};

const messages = { en, am };
export default messages;
