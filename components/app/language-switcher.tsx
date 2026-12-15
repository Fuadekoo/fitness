"use client";

import { Languages } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useI18n } from "@/hooks/use-i18n";
import { LOCALE_INFO, LOCALES, type Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/translate";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

function useChangeLocale() {
  const { locale, setLocale } = useI18n();
  return (next: Locale) => {
    if (next === locale) return;
    setLocale(next);
    playSound("click");
    toast.success(translate(next, "common.language.changed"));
  };
}

/** Compact language menu for the top bar. */
export function LanguageMenu({ className }: { className?: string }) {
  const { locale, t } = useI18n();
  const change = useChangeLocale();
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              aria-label={t("common.language.choose")}
              className={cn(
                "flex h-10 items-center gap-1 rounded-full px-2.5 text-xs font-semibold outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted",
                className,
              )}
            />
          }
        >
          <Languages className="size-[18px]" aria-hidden />
          <span className="min-w-5">{LOCALE_INFO[locale].short}</span>
        </TooltipTrigger>
        <TooltipContent>{t("common.language.label")}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" sideOffset={8} className="w-48 rounded-2xl p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1.5 text-xs">{t("common.language.label")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={locale} onValueChange={(v) => change(v as Locale)}>
            {LOCALES.map((l) => (
              <DropdownMenuRadioItem key={l} value={l} lang={l} className="rounded-lg py-2">
                {LOCALE_INFO[l].label}
                {l !== "en" && <span className="ml-auto text-xs text-muted-foreground">{LOCALE_INFO[l].english}</span>}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Two-option segmented control (English | አማርኛ), for onboarding, the welcome page and settings. */
export function LanguageToggle({ className, size = "chip" }: { className?: string; size?: "chip" | "sm" }) {
  const { locale, t } = useI18n();
  const change = useChangeLocale();
  return (
    <ToggleGroup
      aria-label={t("common.language.label")}
      value={[locale]}
      onValueChange={(v) => v[0] && change(v[0] as Locale)}
      variant="chip"
      size="chip"
      className={className}
    >
      {LOCALES.map((l) => (
        <ToggleGroupItem
          key={l}
          value={l}
          lang={l}
          variant="chip"
          size="chip"
          className={cn(size === "sm" && "h-8 px-3 text-xs")}
        >
          {LOCALE_INFO[l].label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
