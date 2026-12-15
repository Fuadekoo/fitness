import type { Shape } from "./shape";

const en = {
  eyebrow: "App",
  title: "Settings",
  editProfile: "Edit profile & training preferences",
  tour: {
    title: "App tour",
    body: "A one-minute guided walk through every part of Landmark: workouts, sports, progress and settings.",
    start: "Start the tour",
  },
  share: {
    title: "Share Landmark",
    shareTitle: "Landmark Fitness Center",
    shareText: "Train with me at Landmark Fitness Center",
    copied: "Link copied",
    failed: "Couldn't share the link",
    scan: "Scan this code with a phone camera to open Landmark.",
    localBefore: "This is a local address that phones can't reach. Deploy the app (or set",
    localAfter: ") so the QR code points to your public URL.",
    button: "Share link",
  },
  about: {
    title: "About",
    offline:
      "Pages you've opened are saved for offline use once the app is installed or the service worker is active. Your workout data never leaves this device.",
    disclaimer: "Landmark is general fitness guidance, not medical advice. Stop if you feel pain or dizziness.",
    version: "Version {version}",
  },
  sound: {
    title: "Sound",
    effects: "Sound effects",
    effectsHint: "Coaching beeps, rest alerts and celebrations",
    volume: "Volume",
    test: "Test",
  },
  theme: {
    title: "Appearance",
    label: "Theme",
    dark: "Dark",
    light: "Light",
    system: "System",
  },
  data: {
    title: "Your data",
    body: "Landmark stores everything in this browser's LocalStorage, on this device only. There is no account and no cloud sync: other browsers or devices won't see your progress, and clearing site data erases it. Export a backup to keep a copy.",
    stored_one: "{count} workout stored.",
    stored_other: "{count} workouts stored.",
    export: "Export data (JSON)",
    exported: "Your data was exported",
    exportFailed: "Export failed. Please try again.",
    reset: "Reset application",
    resetTitle: "Reset Landmark?",
    resetBody:
      "This permanently deletes your name, preferences, workout history, achievements and settings from this device. Consider exporting your data first.",
    resetConfirm: "Delete everything",
  },
};

const am: Shape<typeof en> = {
  eyebrow: "መተግበሪያ",
  title: "ቅንብሮች",
  editProfile: "መገለጫና የልምምድ ምርጫዎችን አስተካክል",
  tour: {
    title: "የመተግበሪያ ጉብኝት",
    body: "በላንድማርክ እያንዳንዱ ክፍል ውስጥ የአንድ ደቂቃ የተመራ ጉብኝት፦ ልምምዶች፣ ስፖርቶች፣ እድገት እና ቅንብሮች።",
    start: "ጉብኝቱን ጀምር",
  },
  share: {
    title: "ላንድማርክን አጋራ",
    shareTitle: "ላንድማርክ ፊትነስ ሴንተር",
    shareText: "ከእኔ ጋር በላንድማርክ ፊትነስ ሴንተር ይለማመዱ",
    copied: "ሊንኩ ተቀድቷል",
    failed: "ሊንኩን ማጋራት አልተቻለም",
    scan: "ላንድማርክን ለመክፈት ይህን ኮድ በስልክ ካሜራ ይቃኙ።",
    localBefore: "ይህ ስልኮች ሊደርሱበት የማይችሉት የአካባቢ አድራሻ ነው። የQR ኮዱ ወደ ይፋዊ አድራሻዎ እንዲጠቁም መተግበሪያውን ያሰማሩ (ወይም",
    localAfter: " ያዘጋጁ)።",
    button: "ሊንኩን አጋራ",
  },
  about: {
    title: "ስለ መተግበሪያው",
    offline:
      "መተግበሪያው ከተጫነ በኋላ የከፈቷቸው ገጾች ያለ ኢንተርኔት እንዲሠሩ ይቀመጣሉ። የልምምድ መረጃዎ ከዚህ መሣሪያ አይወጣም።",
    disclaimer: "ላንድማርክ አጠቃላይ የአካል ብቃት መመሪያ እንጂ የሕክምና ምክር አይደለም። ሕመም ወይም መፍዘዝ ከተሰማዎት ያቁሙ።",
    version: "ስሪት {version}",
  },
  sound: {
    title: "ድምፅ",
    effects: "የድምፅ ውጤቶች",
    effectsHint: "የአሰልጣኝ ድምፆች፣ የእረፍት ማንቂያዎችና የደስታ ድምፆች",
    volume: "የድምፅ መጠን",
    test: "ሞክር",
  },
  theme: {
    title: "ገጽታ",
    label: "ገጽታ",
    dark: "ጨለማ",
    light: "ብሩህ",
    system: "የስርዓቱ",
  },
  data: {
    title: "የእርስዎ መረጃ",
    body: "ላንድማርክ ሁሉንም ነገር በዚህ አሳሽ LocalStorage ውስጥ፣ በዚህ መሣሪያ ላይ ብቻ ያስቀምጣል። መለያም ሆነ የክላውድ ማመሳሰል የለም፦ ሌሎች አሳሾች ወይም መሣሪያዎች እድገትዎን አያዩም፣ የድረ-ገጹን መረጃ ማጽዳትም ይሰርዘዋል። ቅጂ ለማስቀመጥ የመረጃ ምትኬ ያውርዱ።",
    stored_one: "{count} ልምምድ ተቀምጧል።",
    stored_other: "{count} ልምምዶች ተቀምጠዋል።",
    export: "መረጃ አውርድ (JSON)",
    exported: "መረጃዎ ወርዷል",
    exportFailed: "ማውረድ አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
    reset: "መተግበሪያውን ዳግም አስጀምር",
    resetTitle: "ላንድማርክን ዳግም ያስጀምሩ?",
    resetBody:
      "ይህ ስምዎን፣ ምርጫዎችዎን፣ የልምምድ ታሪክዎን፣ ስኬቶችዎንና ቅንብሮችዎን ከዚህ መሣሪያ እስከመጨረሻው ይሰርዛል። አስቀድመው መረጃዎን ማውረድ ያስቡበት።",
    resetConfirm: "ሁሉንም ሰርዝ",
  },
};

const messages = { en, am };
export default messages;
