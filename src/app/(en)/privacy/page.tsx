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
      <p className="mt-3 text-sm text-zinc-500">Last updated: 2026-12-30</p>

      <div className="card mt-8 space-y-6 p-7 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Accounts</h2>
          <p className="mt-2 text-zinc-400">
            Browsing needs no account; the support agent, ROCm Assistant and the model endpoint require signing in, with GitHub or an e-mail code. The GitHub token is discarded after reading your identity and e-mail. We store the display name, provider identifier, verified e-mail, avatar URL, role, account status and sign-in times; no phone numbers.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Sessions, devices and deployment history</h2>
          <p className="mt-2 text-zinc-400">
            Web session and device tokens are stored only as hashes; web sessions use Secure, HttpOnly cookies. For each deployment, question or troubleshooting task, your account keeps only the time, outcome, recipe used and hardware and software versions. On the account page you can export your data, revoke devices and delete the account (with these records).
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Conversations</h2>
          <p className="mt-2 text-zinc-400">
            The full conversation stays in the client on your computer. The server keeps an ongoing conversation only until 24 hours after its last activity; to continue later the client sends only where the conversation stands, not its history.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Language model and experience base</h2>
          <p className="mt-2 text-zinc-400">
            Questions, state files, plans and errors, and the local deployment records a client sends when asking to remove something (the commands that ran, what was installed and where, the server&apos;s program path and command line), are sent to the language-model service of our partner AMD RadeonCloud. The model queries this site&apos;s knowledge and experience bases and may search and fetch public web pages. Before deletion, a conversation is turned into a case (hardware and software versions, setup method, problems and solutions) with no user information, used only by the support agent.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Model endpoint</h2>
          <p className="mt-2 text-zinc-400">
            Model endpoint requests are forwarded to the language-model service of our partner AMD RadeonCloud. We record only daily request counts and usage per account; prompts and replies are not stored.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">ROCm Assistant</h2>
          <p className="mt-2 text-zinc-400">
            A question to ROCm Assistant, with the earlier turns of the same conversation, is forwarded to the language-model service of our partner AMD RadeonCloud. For each question we log the account, the time, the length of the question, which knowledge-base records were used, the token counts and how long the answer took; questions and answers are not stored. The list of conversations is kept in your browser&apos;s local storage and can be deleted there.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Hosting and third parties</h2>
          <p className="mt-2 text-zinc-400">
            The site is served through Cloudflare and nginx; benchmark data is read from /data/bundle.json. External sites such as GitHub and Hugging Face have their own policies; contributions on GitHub are processed and published by GitHub.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Analytics</h2>
          <p className="mt-2 text-zinc-400">
            We use our own script, no third-party analytics: page views, clicks, referrer, time zone, browser language, window size, whether the browser is automated, time on page and scroll depth, linked by random ids in local storage; the ra_lang cookie remembers the interface language. Hosting and DNS providers may keep ordinary operational logs.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Retention and changes</h2>
          <p className="mt-2 text-zinc-400">
            Web sessions expire after 30 days without activity; credentials from device authorization and OAuth sign-in lapse after 90 days unused; every signed-in device can be revoked on the account page. We update this page if data collection changes materially. Contact: admin@radeon-arena.com.
          </p>
        </section>
      </div>
    </section>
  );
}
