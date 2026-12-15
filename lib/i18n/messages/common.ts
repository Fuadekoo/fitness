import type { Shape } from "./shape";

const en = {
  appName: "Landmark Fitness Center",
  back: "Back",
  next: "Next",
  continue: "Continue",
  cancel: "Cancel",
  close: "Close",
  done: "Done",
  save: "Save",
  edit: "Edit",
  delete: "Delete",
  skip: "Skip",
  start: "Start",
  finish: "Finish",
  retry: "Try again",
  loading: "Loading…",
  min: "min",
  sec: "sec",
  minutes_one: "{count} minute",
  minutes_other: "{count} minutes",
  days_one: "{count} day",
  days_other: "{count} days",
  language: {
    label: "Language",
    choose: "Choose language",
    hint: "Choose the language used across the app.",
    changed: "Language changed to English",
  },
};

const am: Shape<typeof en> = {
  appName: "ላንድማርክ ፊትነስ ሴንተር",
  back: "ተመለስ",
  next: "ቀጣይ",
  continue: "ቀጥል",
  cancel: "ይቅር",
  close: "ዝጋ",
  done: "ተጠናቋል",
  save: "አስቀምጥ",
  edit: "አስተካክል",
  delete: "ሰርዝ",
  skip: "ዝለል",
  start: "ጀምር",
  finish: "ጨርስ",
  retry: "እንደገና ሞክር",
  loading: "በመጫን ላይ…",
  min: "ደቂቃ",
  sec: "ሰከንድ",
  minutes_one: "{count} ደቂቃ",
  minutes_other: "{count} ደቂቃ",
  days_one: "{count} ቀን",
  days_other: "{count} ቀናት",
  language: {
    label: "ቋንቋ",
    choose: "ቋንቋ ይምረጡ",
    hint: "በመተግበሪያው ውስጥ የሚጠቀሙበትን ቋንቋ ይምረጡ።",
    changed: "ቋንቋው ወደ አማርኛ ተቀይሯል",
  },
};

const messages = { en, am };
export default messages;
