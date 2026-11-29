import type { Metadata } from "next";
import Link from "next/link";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Privacy - Radeon Arena",
  description: "Privacy notice for Radeon Arena.",
  alternates: alternates("en", "/privacy"),
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link href="/" className="text-sm text-radeon-400 hover:text-radeon-300">← Back to home</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-zinc-50">Privacy</h1>
      <p className="mt-3 text-sm text-zinc-500">Last updated: 2026-11-29</p>

      <div className="card mt-8 space-y-6 p-7 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Accounts and sign-in</h2>
          <p className="mt-2 text-zinc-400">
            Browsing this site needs no account; the support agent and the model endpoint require signing in. GitHub sign-in uses Radeon Arena&apos;s own OAuth app with state and PKCE. The GitHub access token is used only to read your identity and your public or verified primary e-mail, and is discarded afterwards. Every account needs a verified e-mail; when GitHub does not provide one, we ask you to enter one and confirm it with a code. We do not collect phone numbers. E-mail codes are single-use and expire after 10 minutes. We store the display name, the provider&apos;s stable identifier, the verified e-mail, the avatar URL, the role, the account status and sign-in times.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Sessions, devices, and deployment history</h2>
          <p className="mt-2 text-zinc-400">
            Web session tokens and device tokens are random values; only their hashes are stored. Web sessions use Secure, HttpOnly, SameSite=Lax cookies. A device record holds the install id, name, creation and last-use time and revocation status. To prevent abuse, IP addresses are kept only as IPv4 /24 or IPv6 /48 prefixes.
          </p>
          <p className="mt-2 text-zinc-400">
            For each deployment, question or troubleshooting task, your account keeps one record only: the time, the outcome status, the recipe used, and the machine&apos;s hardware and software versions and models (GPU, memory, operating system, ROCm, Docker and so on). On the account page you can view these records, export your account data, revoke devices and delete the account; deleting the account also deletes these records and the device credentials.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Conversations are not kept</h2>
          <p className="mt-2 text-zinc-400">
            Conversation history lives in the local client on your own computer. The server does not keep conversations: an ongoing conversation stays on the server temporarily so it can go back and forth (common API tokens, authorization headers, key and password assignments, IP addresses and home-directory usernames are masked before it is stored). Finished or not, it is deleted 24 hours after its last activity, after being turned into a case. To continue later, the client only describes where the conversation stands (for example the current plan and which step it reached); no history is uploaded. GitHub access tokens, OAuth codes, Web session tokens, device tokens, cookies and API keys are never written into a conversation.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Support agent and model processing</h2>
          <p className="mt-2 text-zinc-400">
            Questions, machine profiles, plans and diagnoses are sent to the language-model service provided by our partner AMD RadeonCloud. To answer, the model queries the knowledge base and the experience base on the Radeon Arena server (what it finds is passed to the model), and may send search queries to DuckDuckGo and GitHub and fetch public web pages. After writing a plan, the model also reviews every command to be run and marks its risk. Do not include credentials or unrelated personal data.
          </p>
          <p className="mt-2 text-zinc-400">
            When a case is written, the conversation is redacted once more (also removing e-mail addresses, MAC addresses, internal host names and account or device identifiers) and the model above turns it into a case: hardware and software versions and models, the setup method, the problems met and how they were solved, the outcome and the speed. Cases contain no user information; they improve later answers, are read only by the support agent and are not opened to anyone outside.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Model endpoint</h2>
          <p className="mt-2 text-zinc-400">
            Signed-in users can call language models through the Radeon Arena model endpoint; requests are forwarded to the language-model service provided by our partner AMD RadeonCloud. We record only request counts and usage per account and day; prompts and replies are not stored.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Static hosting and third-party requests</h2>
          <p className="mt-2 text-zinc-400">
            This is a static site served through Cloudflare and an nginx origin. Your browser reads benchmark data from /data/bundle.json on this site, generated from the public radeonrun repository. External links and community resources such as GitHub, Hugging Face and ROCm are subject to their own policies.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">GitHub contributions</h2>
          <p className="mt-2 text-zinc-400">
            Recipes and benchmark results are submitted through GitHub pull requests and issues. GitHub account information, commit metadata, comments and reviews are processed by GitHub and published under GitHub&apos;s platform rules and policies.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Analytics</h2>
          <p className="mt-2 text-zinc-400">
            This site uses its own analytics script and no third-party analytics service. The script sends page views, clicks (link text and address), the referring page, time zone, browser language, window size, whether the browser reports itself as automated, time on page and scroll depth to this site&apos;s /event endpoint, linked by random visitor and session ids kept in the browser&apos;s local storage. A ra_lang cookie remembers whether you last used Chinese or English, so the account page shows the same language. Hosting and DNS providers may keep ordinary operational logs, such as request metadata needed for security, stability and abuse prevention.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Retention and changes</h2>
          <p className="mt-2 text-zinc-400">
            Web sessions expire after 30 days without activity; device credentials lapse after 90 days without use. Operational and audit records are kept only as far as security and support require. If data collection changes materially, we update this notice before or at the same time. Contact: admin@radeon-arena.com.
          </p>
        </section>
      </div>
    </section>
  );
}
