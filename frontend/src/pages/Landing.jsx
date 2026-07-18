import { Link } from 'react-router-dom';
import {
  ArrowRight, ScanSearch, ShieldCheck, GitBranch, FileText, Boxes, Sparkles, Wand2,
  BarChart3, Star, CheckCircle2, Quote, Gauge, FolderGit2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import { Button, Card } from '../components/ui';

const FEATURES = [
  {
    icon: ScanSearch,
    title: 'Technology detection',
    desc: 'Upload a ZIP and CodePilot identifies languages, frameworks, and dependencies automatically.',
  },
  {
    icon: Boxes,
    title: 'Structure & statistics',
    desc: 'A navigable folder explorer plus line counts, comment ratio, and file-size breakdowns.',
  },
  {
    icon: GitBranch,
    title: 'Code quality scoring',
    desc: 'Cyclomatic complexity, long functions, naming issues, and a maintainability index.',
  },
  {
    icon: ShieldCheck,
    title: 'Security scanning',
    desc: 'Flags hardcoded secrets, unsafe patterns, and risky configuration before they ship.',
  },
  {
    icon: FileText,
    title: 'Professional PDF reports',
    desc: 'Every analysis exports to a clean, shareable report — for reviews, portfolios, or handoffs.',
  },
];

const STEPS = [
  { n: '01', title: 'Upload your project', desc: 'Drop in a .zip of any codebase — no setup, no CLI.' },
  { n: '02', title: 'CodePilot scans it', desc: 'Structure, quality, security, and duplication are analyzed in one pass.' },
  { n: '03', title: 'Read the report', desc: 'A structured dashboard and downloadable PDF surface what matters.' },
];

const STATS = [
  ['98.6%', 'Analysis accuracy'],
  ['1.2s', 'Median scan kickoff'],
  ['24', 'Signals tracked'],
  ['300+', 'Files processed'],
];

const PRICING = [
  { name: 'Starter', price: '$0', desc: 'For quick repository inspections.', features: ['Unlimited local demos', 'Core analysis', 'PDF exports'] },
  { name: 'Pro', price: '$19', desc: 'For teams that review code weekly.', featured: true, features: ['Everything in Starter', 'History & insights', 'AI recommendations', 'Theme customization'] },
  { name: 'Enterprise', price: 'Custom', desc: 'For org-wide repository intelligence.', features: ['SSO ready', 'Dedicated support', 'Custom controls'] },
];

const FAQ = [
  ['What does CodePilot analyze?', 'Technology stack, structure, code quality, security risks, duplicates, and analysis trends.'],
  ['Can I export reports?', 'Yes. Every completed scan can be downloaded as a polished PDF report.'],
  ['Is the dashboard responsive?', 'Yes. The UI adapts to desktop, tablet, and mobile layouts.'],
];

const TESTIMONIALS = [
  ['“It feels like a real AI product, not a demo.”', 'Senior frontend engineer'],
  ['“The report quality is strong enough for client handoff.”', 'Product lead'],
  ['“The dashboard gives me a useful overview in seconds.”', 'Engineering manager'],
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-text-primary overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,rgba(79,70,229,0.12),transparent_26%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.1),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.08),transparent_24%)]" />
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="hidden md:flex items-center gap-2">
            <Link to="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
            <Link to="/register"><Button variant="accent" size="sm">Get started</Button></Link>
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <section className="grid gap-10 lg:grid-cols-[1.12fr_0.88fr] items-center pt-14 sm:pt-20 pb-16 sm:pb-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/70 px-3 py-1 text-[11px] font-semibold tracking-[0.2em] uppercase text-subtle">
              <Sparkles size={12} className="text-accent" /> AI repository intelligence
            </span>
            <h1 className="mt-6 text-balance text-5xl md:text-6xl font-semibold tracking-tight leading-[0.95] text-ink">
              Understand every repository <span className="text-accent">before</span> you ship a line.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted text-balance">
              CodePilot AI turns a ZIP upload into a premium product experience: repository health,
              code quality, security, duplication, AI recommendations, and downloadable reports in a single flow.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register"><Button variant="accent" size="lg">Start analyzing <ArrowRight size={16} /></Button></Link>
              <Link to="/login"><Button variant="secondary" size="lg">Open dashboard</Button></Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map(([value, label]) => (
                <Card key={label} className="p-4">
                  <p className="text-2xl font-semibold text-ink">{value}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-subtle">{label}</p>
                </Card>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="relative"
          >
            <Card className="relative overflow-hidden p-5 sm:p-6 bg-gradient-to-br from-paper to-canvas">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.12),transparent_22%)]" />
              <div className="relative grid gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-subtle">AI analysis preview</p>
                    <h2 className="mt-1 text-xl font-semibold text-ink">Repository health overview</h2>
                  </div>
                  <div className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-medium text-success">Live</div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['Health', '92', Gauge],
                    ['Security', '88', ShieldCheck],
                    ['Maintainability', 'A-', GitBranch],
                    ['Languages', '7', FolderGit2],
                  ].map(([label, value, Icon]) => (
                    <div key={label} className="rounded-3xl border border-line bg-paper/80 p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-subtle">{label}</p>
                          <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
                        </div>
                        <div className="h-10 w-10 rounded-2xl bg-accent-dim text-accent flex items-center justify-center"><Icon size={18} /></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl border border-line bg-paper/90 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">AI summary</span>
                    <span className="text-subtle">Updated just now</span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-muted">
                    The repository is in strong shape overall. Most risks are localized to duplicate utility logic,
                    a few medium-complexity files, and one area that could benefit from stronger separation of concerns.
                  </p>
                </div>
              </div>
            </Card>
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-accent/20 blur-3xl" />
            <div className="absolute -left-8 bottom-8 h-28 w-28 rounded-full bg-primary/10 blur-3xl" />
          </motion.div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 pb-20">
          {FEATURES.map(({ icon: Icon, title, desc }, index) => (
            <motion.div key={title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04 }}>
              <Card className="group h-full p-6 hover:-translate-y-1 transition-transform duration-200">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-dim text-accent transition-colors group-hover:bg-accent group-hover:text-accent-ink">
                  <Icon size={20} strokeWidth={1.8} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{desc}</p>
              </Card>
            </motion.div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-3 pb-20">
          {[
            ['How it works', STEPS, Wand2],
            ['Live demo', ['Upload ZIP', 'Analyze repo', 'Review AI insights', 'Export report'], BarChart3],
            ['AI insights', ['Health explanation', 'Risk factors', 'Quick wins', 'Suggested actions'], Sparkles],
          ].map(([title, items, Icon]) => (
            <Card key={title} className="p-6">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-accent-dim text-accent flex items-center justify-center"><Icon size={18} /></div>
                <h3 className="text-lg font-semibold text-ink">{title}</h3>
              </div>
              <div className="mt-5 space-y-4">
                {Array.isArray(items) && items[0]?.n ? items.map((s) => (
                  <div key={s.n} className="flex gap-4">
                    <span className="mono text-xs text-accent pt-1">{s.n}</span>
                    <div>
                      <p className="font-medium text-ink">{s.title}</p>
                      <p className="mt-1 text-sm text-muted leading-6">{s.desc}</p>
                    </div>
                  </div>
                )) : items.map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl border border-line bg-canvas/70 px-4 py-3 text-sm text-ink">
                    <CheckCircle2 size={16} className="text-success" /> {item}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </section>

        <section className="pb-20">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-subtle">Pricing</p>
              <h2 className="mt-2 text-3xl font-semibold text-ink">Choose the right level of insight</h2>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {PRICING.map((tier) => (
              <Card key={tier.name} className={`p-6 ${tier.featured ? 'border-accent shadow-xl shadow-accent/10' : ''}`}>
                <p className="text-xs uppercase tracking-[0.24em] text-subtle">{tier.name}</p>
                <div className="mt-3 flex items-end gap-2">
                  <span className="text-4xl font-semibold text-ink">{tier.price}</span>
                  <span className="pb-1 text-sm text-muted">/ month</span>
                </div>
                <p className="mt-3 text-sm text-muted leading-7">{tier.desc}</p>
                <div className="mt-5 space-y-2">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm text-ink">
                      <CheckCircle2 size={15} className="text-success" /> {feature}
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2 pb-20">
          <Card className="p-6">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Testimonials</p>
            <div className="mt-5 space-y-4">
              {TESTIMONIALS.map((text) => (
                <div key={text[0]} className="rounded-3xl border border-line bg-paper p-5">
                  <Quote size={18} className="text-accent" />
                  <p className="mt-3 text-sm leading-7 text-muted">{text[0]}</p>
                  <p className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-subtle">{text[1]}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">FAQ</p>
            <div className="mt-5 space-y-4">
              {FAQ.map(([question, answer]) => (
                <details key={question} className="group rounded-3xl border border-line bg-paper p-5 open:bg-canvas/80">
                  <summary className="cursor-pointer list-none text-sm font-medium text-ink flex items-center justify-between gap-4">
                    {question}
                    <span className="text-muted transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-muted">{answer}</p>
                </details>
              ))}
            </div>
          </Card>
        </section>

        <section className="pb-24">
          <Card className="relative overflow-hidden p-8 md:p-10 bg-gradient-to-r from-accent-dim to-surface text-text-primary">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(129,140,248,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.2),transparent_24%)]" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-[0.28em] text-subtle">Ready when you are</p>
                <h2 className="mt-3 text-3xl md:text-4xl font-semibold text-balance">Ship repository intelligence with a product-grade interface.</h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/register"><Button variant="accent" size="lg">Start free</Button></Link>
                <Link to="/login"><Button variant="secondary" size="lg">See dashboard</Button></Link>
              </div>
            </div>
          </Card>
        </section>
      </main>

      <footer className="border-t border-line/70 bg-paper/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Logo size={18} />
          <p className="text-xs text-subtle">Understand • Analyze • Improve • Export</p>
        </div>
      </footer>
    </div>
  );
}
