import Link from 'next/link';
import { Button } from '@/components/ui/button';

const AGENTS = [
  { emoji: '🎯', name: 'Jordan', title: 'Product Manager', color: 'text-violet-400', desc: 'Sets the agenda, defines MVP scope, flags cold-start and audience risks' },
  { emoji: '🏗️', name: 'Alex', title: 'Architect', color: 'text-blue-400', desc: 'Picks the tech stack, designs the system, identifies scalability bottlenecks' },
  { emoji: '✏️', name: 'Sam', title: 'UX Designer', color: 'text-emerald-400', desc: 'Maps user flows, designs key screens, calls out onboarding & empty state problems' },
  { emoji: '🗄️', name: 'Riley', title: 'DB Engineer', color: 'text-amber-400', desc: 'Designs the schema, sets indexing strategy, flags data integrity risks' },
];

const STEPS = [
  { n: '01', title: 'Describe your idea', desc: 'Paste your rough concept in plain English — no technical spec needed.' },
  { n: '02', title: 'Watch the War Room', desc: '4 AI experts debate live, challenging each other and voting on every decision.' },
  { n: '03', title: 'Get your Blueprint', desc: 'A production-ready technical spec: stack, schema, risks, roadmap, and more.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <header className="border-b border-zinc-900 px-6 h-14 flex items-center justify-between max-w-6xl mx-auto">
        <span className="font-bold text-lg tracking-tight">⚡ SpecForge</span>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
              Sign in
            </Button>
          </Link>
          <Link href="/signup">
            <Button size="sm" className="bg-violet-600 hover:bg-violet-500 text-white">
              Get started free
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 text-sm text-violet-400 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          AI expert panel · live streaming debate
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight mb-6">
          Plan your app right<br />
          <span className="text-violet-400">before you build it.</span>
        </h1>
        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Drop your app idea into SpecForge and watch 4 AI specialists — a PM, Architect, UX Designer,
          and DB Engineer — debate every detail live. Get a full technical blueprint in minutes, not days.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/signup">
            <Button size="lg" className="bg-violet-600 hover:bg-violet-500 text-white px-8 h-12 text-base">
              Launch your first War Room →
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white h-12 text-base">
              Sign in
            </Button>
          </Link>
        </div>
      </section>

      {/* Why it exists */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8">
          <p className="text-zinc-400 leading-relaxed text-base">
            <span className="text-white font-semibold">Sound familiar?</span> You spend weeks building an AI writing tool, then discover your only target audience feels threatened by it.
            Or you launch a dating app and immediately hit the cold-start problem. Or you build on a tiny SQLite database, only to realize on day one you need something that scales to millions.
          </p>
          <p className="text-zinc-400 leading-relaxed text-base mt-4">
            SpecForge exists to catch those problems <span className="text-white font-semibold">before you write a single line of code</span> —
            by running your idea through a panel of expert agents who argue, challenge, and vote on every decision.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-center mb-12">How it works</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {STEPS.map(step => (
            <div key={step.n} className="text-center">
              <div className="text-3xl font-black text-violet-500/30 mb-3">{step.n}</div>
              <h3 className="font-semibold text-white mb-2">{step.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Agents */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-center mb-3">Your expert panel</h2>
        <p className="text-zinc-400 text-center mb-10 text-sm">
          Each agent has a distinct personality, specific domain ownership, and a vote on every decision.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {AGENTS.map(agent => (
            <div key={agent.name} className="bg-zinc-900/60 border border-zinc-800 rounded-xl px-5 py-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{agent.emoji}</span>
                <div>
                  <span className="font-semibold text-white">{agent.name}</span>
                  <span className={`text-xs ml-2 ${agent.color}`}>{agent.title}</span>
                </div>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed">{agent.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Blueprint preview */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-center mb-3">What you get</h2>
        <p className="text-zinc-400 text-center mb-10 text-sm">
          A structured, exportable Blueprint covering every dimension of your app.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            'Tech stack recommendations',
            'Database schema + indexes',
            'API endpoint surface',
            'Component architecture',
            'Core user flows',
            'Deployment strategy',
            'Risk assessment matrix',
            'Scaling strategy',
            'Week-by-week roadmap',
          ].map(item => (
            <div key={item} className="bg-zinc-900/40 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-300 flex items-center gap-2">
              <span className="text-violet-500 text-xs">✓</span>
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-6 pb-24 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to stop building the wrong thing?</h2>
        <p className="text-zinc-400 mb-8">Free to start. No credit card required.</p>
        <Link href="/signup">
          <Button size="lg" className="bg-violet-600 hover:bg-violet-500 text-white px-10 h-12 text-base">
            Launch your first War Room →
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-600">
        SpecForge — Built with Next.js 15, Supabase, and Anthropic Claude
      </footer>
    </div>
  );
}
