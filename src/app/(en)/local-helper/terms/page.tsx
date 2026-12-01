import type { Metadata } from "next";
import Link from "next/link";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Radeon Deploy Helper Terms - Radeon Arena",
  description: "Terms of use for Radeon Deploy Helper.",
  alternates: alternates("en", "/local-helper/terms"),
};

export default function LocalHelperTermsPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link href="/" className="text-sm text-radeon-400 hover:text-radeon-300">← Back to home</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-zinc-50">Radeon Deploy Helper Terms of Use</h1>
      <p className="mt-3 text-sm text-zinc-500">Last updated: 2026-12-01</p>

      <div className="card mt-8 space-y-6 p-7 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Scope</h2>
          <p className="mt-2 text-zinc-400">
            Radeon Deploy Helper (“the software”) is developed by RadeonArena and is free and open source. Installing or using it means you accept these terms; if you do not, do not install it, or uninstall it. The Radeon Arena online services it calls are covered by the <Link href="/terms/" className="text-radeon-400 hover:underline">terms</Link> and <Link href="/privacy/" className="text-radeon-400 hover:underline">privacy policy</Link>.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">What the software does</h2>
          <p className="mt-2 text-zinc-400">
            The software sets up and runs local LLMs on your computer. Following a plan, it downloads software and models, runs commands, installs, changes or deletes programs, files and settings, runs as administrator when needed, and may set up autostart or open local ports.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Authorization before running</h2>
          <p className="mt-2 text-zinc-400">
            Before running, the software lists every step and its risk. Once you authorize, it runs the steps in order; on a failure it stops, offers fixes and asks you. Read the steps and back up important data first. Risk marks are for reference only; a step without one is not guaranteed safe. You can also decline, read the plan and run it yourself.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Third-party software and models</h2>
          <p className="mt-2 text-zinc-400">
            Downloaded models, inference engines and drivers are under their own licenses, which you must follow.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Data and privacy</h2>
          <p className="mt-2 text-zinc-400">
            Full conversations, run records, ratings, settings and downloaded models and engines stay on your computer (Windows: %LOCALAPPDATA%\RadeonLocalHelper; Linux: ~/.local/share/RadeonLocalHelper); sign-in credentials in .config/radeon-arena under your home folder. Uninstalling asks whether to delete them.
          </p>
          <p className="mt-2 text-zinc-400">
            Sent to Radeon Arena: your request and the state file (your PC&apos;s hardware and software versions, memory and disk space, services already deployed and what each installed, the framework and model in use, how far the steps got, their results and errors, the notes you write in Settings, and a log of the conversation); when you ask to remove something, also your PC&apos;s deployment records (the plan and commands that ran, what was installed and where, the server&apos;s program path and command line, without API keys). The default assistant model is also called through the Radeon Arena model endpoint. If you set your own model service in Settings, assistant conversations go to that service under its policy; your requests still go to Radeon Arena for plans.
          </p>
          <p className="mt-2 text-zinc-400">
            The software has no usage analytics or telemetry; its local service listens only on 127.0.0.1.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Open source</h2>
          <p className="mt-2 text-zinc-400">
            The software is open source under the MIT License; the source code is on GitHub: <Link href="https://github.com/radeon-arena/radeon-local-helper" className="text-radeon-400 hover:underline">radeon-arena/radeon-local-helper</Link>. You can review everything the software does.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Disclaimer</h2>
          <p className="mt-2 text-zinc-400">
            The software is free and open source and provided as is, without any express or implied warranty, including merchantability, fitness for a particular purpose, non-infringement, and the correctness, safety or availability of plans, commands and downloads.
          </p>
          <p className="mt-2 text-zinc-400">
            By using it you acknowledge that it changes your system, that model-generated plans and risk judgements can be wrong, and that third-party software and models can have defects or security problems. You decide whether to use it and what to authorize, and you bear the risk and responsibility.
          </p>
          <p className="mt-2 text-zinc-400">
            To the maximum extent permitted by law, RadeonArena and the contributors are not liable for any direct, indirect, incidental or consequential loss, including data loss, damage to the system or drivers, failure to boot, hardware damage and downtime, even if advised of the possibility.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Changes and contact</h2>
          <p className="mt-2 text-zinc-400">
            New versions may update these terms; installing a new version means you accept them. Contact: admin@radeon-arena.com
          </p>
        </section>
      </div>
    </section>
  );
}
