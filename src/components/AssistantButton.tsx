"use client";

// The pill that floats at the bottom right of every site page and opens ROCm Assistant (/handbook):
// a speech bubble and "Ask ROCm Assistant". The assistant page itself does not show it.
// Styles: .assistant-fab in globals.css.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { enPath, lp, type Lang } from "@/lib/i18n";

export function AssistantButton({ lang }: { lang: Lang }) {
  const pathname = usePathname() || "/";
  if (enPath(pathname).replace(/\/+$/, "") === "/handbook") return null;
  return (
    // The button is in view on every page: without prefetch={false} each page view would also
    // download the chat page.
    <Link href={lp(lang, "/handbook")} prefetch={false} className="assistant-fab" data-assistant-button>
      <svg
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
      {/* Not the header link's "ROCm Assistant": the site's click statistics record a link by its
          text and address, and this wording tells the two apart. */}
      <span>{lang === "zh" ? "问 ROCm 助手" : "Ask ROCm Assistant"}</span>
    </Link>
  );
}
