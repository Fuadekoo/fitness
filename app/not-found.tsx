import Link from "next/link";
import { LogoMark } from "@/components/app/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-14" />
      <h1 className="mt-8 font-display text-6xl leading-none font-extrabold uppercase italic">Off track</h1>
      <p className="mt-3 max-w-sm text-muted-foreground">We couldn&apos;t find that page or workout.</p>
      <Link href="/dashboard" className={`${buttonVariants({ size: "xl" })} mt-8`}>
        Back to home
      </Link>
    </div>
  );
}
