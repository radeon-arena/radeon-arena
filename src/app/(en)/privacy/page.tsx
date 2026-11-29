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
            Signing in is optional. GitHub sign-in, when configured, uses Radeon Arena&apos;s own OAuth
            application with state and PKCE. The GitHub access token is used only to fetch your identity
            and your public or verified primary email, then discarded. Every account needs a verified email
            address; if GitHub provides none, we ask you for one and confirm it with a code. We do not
            collect phone numbers. Email codes are single-use and expire after 10 minutes.
            We store a display name, stable provider identifier, verified email, avatar URL,
            role, account status, and login timestamps.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Sessions, devices, and deployment history</h2>
          <p className="mt-2 text-zinc-400">
            Web session and device tokens are random values stored only as hashes. Web sessions use a
            Secure, HttpOnly, SameSite=Lax cookie. Device records contain an install identifier, label,
            creation and last-use times, and revocation state. When you authorize a device, you can link
            that install&apos;s Radeon Arena deployment sessions, machine profile, requested task, generated
            plan, result status, and troubleshooting events to your account. IP addresses are reduced to
            an IPv4 /24 or IPv6 /48 prefix for abuse prevention.
          </p>
          <p className="mt-2 text-zinc-400">
            The Account page lets you export your account data, revoke devices, and delete your account.
            Deleting an account removes its linked deployment sessions and device credentials and returns
            the local install to anonymous use.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Support agent and model processing</h2>
          <p className="mt-2 text-zinc-400">
            A support agent task (deployment plan, question or troubleshooting) stores the structured machine
            profile, the question or requested task, follow-up messages, replies, generated plans, redacted
            troubleshooting events, the reply language, and any outcome you explicitly report. This supports
            multi-step tasks, your history, and troubleshooting. Questions, machine profiles, plans and diagnoses are sent to the
            language-model service provided by our partner AMD RadeonCloud. To answer, the model queries the knowledge base and the
            experience base on the Radeon Arena server (what it finds is passed to the model), and may send search queries
            to DuckDuckGo and GitHub and fetch public web pages. After writing a plan, the model also reviews every command
            to be run and marks its risk. Do not include credentials or unrelated personal data.
          </p>
          <p className="mt-2 text-zinc-400">
            Before storing questions, error text and follow-ups, the service masks common API tokens, authorization
            headers, key and password assignments, IPv4 addresses, and home-directory usernames. The MCP client also
            redacts reported errors. GitHub access tokens, OAuth codes, Web session tokens, device tokens,
            cookies, and API keys are not stored in session records. Logged-in users can export or delete their
            account and linked sessions. Anonymous-session automatic retention is not yet implemented.
          </p>
          <p className="mt-2 text-zinc-400">
            Experience base: when a support conversation (other than a refused off-topic request) has finished or been
            quiet for 30 minutes, the service redacts the transcript again (also removing e-mail addresses, MAC addresses,
            internal host names and account or device identifiers) and has the model above write a case summary: the
            platform, the framework and model used, the problems met and how they were solved, the outcome and the speed.
            The summary is redacted once more and kept on the Radeon Arena server to improve later answers to other users.
            A case holds no account, device, e-mail or IP, only a one-way hash of the conversation id; the experience base
            is not opened to anyone outside and is read only by the support agent.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Static hosting and third-party requests</h2>
          <p className="mt-2 text-zinc-400">
            The site is served as a static website through Cloudflare and an nginx origin. Your browser
            loads static benchmark data from this site&apos;s <code>/data/bundle.json</code>, which is
            generated from the public radeonrun repository. External links, including GitHub, Hugging
            Face, ROCm, and other community resources, are governed by those services&apos; own policies.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">GitHub contributions</h2>
          <p className="mt-2 text-zinc-400">
            Submitting recipes or benchmark results happens on GitHub through pull requests and issues.
            GitHub account information, commit metadata, comments, and review activity are processed by
            GitHub and are public according to GitHub&apos;s platform behavior and policies.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Analytics</h2>
          <p className="mt-2 text-zinc-400">
            The site runs its own analytics script; no third-party analytics service is used. It sends
            page views, clicks (link text and address), the referring page, time zone, browser language,
            window size, whether the browser reports automation, time on page and scroll depth to this
            site&apos;s <code>/event</code> endpoint, keyed by random visitor and session IDs kept in your
            browser&apos;s local storage. A <code>ra_lang</code> cookie remembers whether you last read
            the site in English or Chinese, so the account pages can use the same language. Hosting and DNS providers may retain standard operational logs,
            such as request metadata needed for security, reliability, and abuse prevention.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Retention and changes</h2>
          <p className="mt-2 text-zinc-400">
            Web sessions expire after 30 days of inactivity and device credentials after 90 days without
            use. Operational and audit records are retained only as needed for security and support. We
            will update this notice before or alongside material changes to account data collection.
          </p>
        </section>
      </div>
    </section>
  );
}
