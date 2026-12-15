import catalog from "./catalog";
import common from "./common";
import dashboard from "./dashboard";
import explore from "./explore";
import media from "./media";
import onboarding from "./onboarding";
import profile from "./profile";
import progress from "./progress";
import session from "./session";
import settings from "./settings";
import shell from "./shell";
import tour from "./tour";
import welcome from "./welcome";
import workouts from "./workouts";

const AREAS = {
  common,
  catalog,
  shell,
  tour,
  media,
  welcome,
  onboarding,
  dashboard,
  progress,
  explore,
  workouts,
  session,
  profile,
  settings,
};

type Areas = typeof AREAS;

export const MESSAGES = {
  en: Object.fromEntries(Object.entries(AREAS).map(([k, v]) => [k, v.en])) as { [K in keyof Areas]: Areas[K]["en"] },
  am: Object.fromEntries(Object.entries(AREAS).map(([k, v]) => [k, v.am])) as { [K in keyof Areas]: Areas[K]["am"] },
};
