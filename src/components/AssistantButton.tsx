// The red button in the site header, left of the language switch, that opens ROCm Assistant (/handbook):
// a speech bubble and "Ask ROCm Assistant". The assistant page has no site header, so it is not there.
import Link from "next/link";
import { lp, type Lang } from "@/lib/i18n";

export function AssistantButton({ lang }: { lang: Lang }) {
  return (
    <Link
      href={lp(lang, "/handbook")}
      data-assistant-button
      // The row also holds the logo, the language switch and the account icon, and must not wrap:
      // under 520px the words are a size smaller (the logo's name appears from 480px, and the English
      // words at full size measured 486px to fit beside it), and under 360px only the icon is left
      // (the words stay as the link's name).
      className="mr-1 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-radeon-500 pl-3 pr-3.5 text-sm font-semibold leading-none text-white transition-colors hover:bg-radeon-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 max-[519px]:text-[13px] max-[359px]:w-9 max-[359px]:justify-center max-[359px]:px-0"
    >
      <svg
        className="h-[18px] w-[18px] shrink-0"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {/* A round speech bubble with its tail at the lower left. */}
        <path d="M12 3a9 9 0 1 1-4.1 17L3 21l1.1-4.6A9 9 0 0 1 12 3Z" />
      </svg>
      <span className="whitespace-nowrap max-[359px]:sr-only">{lang === "zh" ? "问 ROCm 助手" : "Ask ROCm Assistant"}</span>
    </Link>
  );
}
