import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle,
  FolderKanban,
  ClipboardCheck,
  Users,
  BarChart3,
  Zap,
  Shield,
  Star,
  ChevronRight,
} from 'lucide-react';

const features = [
  {
    icon: FolderKanban,
    title: 'Project Alignment',
    description: 'Keep every stakeholder on the same page with real-time project tracking across SD, DD, and CD phases.',
  },
  {
    icon: ClipboardCheck,
    title: 'Streamlined Approvals',
    description: 'No more email chains. Route material selections, drawings, and specs to the right approver instantly.',
  },
  {
    icon: Users,
    title: 'Team Coordination',
    description: 'Assign tasks, track progress, and keep your design team moving together — not in circles.',
  },
  {
    icon: BarChart3,
    title: 'Budget Visibility',
    description: 'Real-time budget tracking across all projects so you never lose sight of the bottom line.',
  },
  {
    icon: Zap,
    title: 'Smart Notifications',
    description: 'Get alerted about overdue tasks, pending approvals, and milestone deadlines before they become problems.',
  },
  {
    icon: Shield,
    title: 'Document Control',
    description: 'Centralized file management for drawings, specs, and submittals — always the latest version.',
  },
];

const steps = [
  {
    num: '01',
    title: 'Create your project',
    description: 'Set up your project with phase tracking, budget, and team assignments in under a minute.',
  },
  {
    num: '02',
    title: 'Assign & align',
    description: 'Break work into tasks, route approvals, and give everyone clear visibility into what\u2019s next.',
  },
  {
    num: '03',
    title: 'Deliver on time',
    description: 'Track progress, catch bottlenecks early, and deliver projects that exceed expectations.',
  },
];

const testimonials = [
  {
    quote: "Puente replaced three different tools we were using. Now our entire team — from designers to project managers — lives in one place.",
    name: 'Sarah Chen',
    role: 'Design Director',
    company: 'Studio Forma',
  },
  {
    quote: "The approval workflow alone saved us 10 hours a week. No more chasing clients for sign-offs over email.",
    name: 'Michael Torres',
    role: 'Principal',
    company: 'Torres + Associates',
  },
  {
    quote: "Finally, a project tool that understands how design firms actually work — phases, submittals, and all.",
    name: 'Emily Park',
    role: 'Project Manager',
    company: 'Atelier Park',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 overflow-hidden">
      {/* ── Navigation ── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg border-b border-gray-100 dark:border-gray-800/50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-coral-500 to-coral-400 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">
              Puente<span className="text-coral-400">.</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">How It Works</a>
            <a href="#testimonials" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Testimonials</a>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="text-sm font-medium text-white bg-coral-500 hover:bg-coral-600 px-4 py-2 rounded-lg transition-all shadow-sm shadow-coral-200 dark:shadow-none btn-press"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="pt-32 pb-20 md:pt-40 md:pb-32 relative">
        {/* Subtle gradient orb background */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-coral-100/40 via-coral-50/20 to-transparent dark:from-coral-900/20 dark:via-coral-900/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-coral-50 dark:bg-coral-900/20 border border-coral-200 dark:border-coral-800/30 mb-8 landing-fade-in">
              <Zap className="w-3.5 h-3.5 text-coral-500" />
              <span className="text-xs font-semibold text-coral-600 dark:text-coral-400 tracking-wide uppercase">Built for Design Studios</span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-[1.08] landing-fade-in landing-delay-1">
              Project alignment,
              <br />
              <span className="bg-gradient-to-r from-coral-500 to-coral-400 bg-clip-text text-transparent">beautifully simple.</span>
            </h1>

            <p className="mt-6 text-lg md:text-xl text-gray-500 dark:text-gray-400 leading-relaxed max-w-2xl mx-auto landing-fade-in landing-delay-2">
              Puente connects your design team, clients, and contractors in one elegant workspace.
              Track projects from schematic design through construction — no spreadsheets required.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 landing-fade-in landing-delay-3">
              <Link
                to="/signup"
                className="group w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-coral-500 hover:bg-coral-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-coral-200/50 dark:shadow-coral-900/30 btn-press text-sm"
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#how-it-works"
                className="group w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:border-gray-300 dark:hover:border-gray-600 transition-all text-sm"
              >
                See How It Works
                <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Hero image placeholder */}
          <div className="mt-16 md:mt-20 max-w-5xl mx-auto landing-fade-in landing-delay-4">
            <div className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-2xl shadow-gray-200/60 dark:shadow-black/40">
              <div className="aspect-[16/9] bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
                <div className="text-center space-y-3 px-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-coral-500 to-coral-400 flex items-center justify-center mx-auto shadow-lg shadow-coral-200/50 dark:shadow-coral-900/30">
                    <FolderKanban className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-400 dark:text-gray-500 max-w-xs">
                    Replace with: Screenshot of Puente dashboard showing active projects, tasks, and approvals
                  </p>
                </div>
              </div>
              {/* Gloss effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-white/0 via-white/0 to-white/30 dark:to-white/5 pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Trusted By ── */}
      <section className="py-16 border-y border-gray-100 dark:border-gray-800/50">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-10">
            Trusted by leading design studios
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
            {['Studio Forma', 'Torres + Associates', 'Atelier Park', 'Bureau Design Co.', 'Lineage Interiors'].map(
              (name) => (
                <span
                  key={name}
                  className="text-base font-semibold text-gray-300 dark:text-gray-700 tracking-tight"
                >
                  {name}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-semibold text-coral-500 uppercase tracking-[0.2em] mb-3">Features</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white tracking-tight">
              Everything your studio needs
            </h2>
            <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed">
              Purpose-built for architecture and interior design teams who demand clarity across every phase of the project lifecycle.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <div
                key={feat.title}
                className="group p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-coral-200 dark:hover:border-coral-800/40 bg-white dark:bg-gray-900 hover:shadow-lg hover:shadow-coral-50 dark:hover:shadow-coral-900/10 transition-all duration-300"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="w-10 h-10 rounded-xl bg-coral-50 dark:bg-coral-900/20 flex items-center justify-center mb-4 group-hover:bg-coral-100 dark:group-hover:bg-coral-900/30 transition-colors">
                  <feat.icon className="w-5 h-5 text-coral-500" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-24 md:py-32 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-semibold text-coral-500 uppercase tracking-[0.2em] mb-3">How It Works</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white tracking-tight">
              From chaos to clarity in three steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {steps.map((step) => (
              <div key={step.num} className="relative text-center md:text-left">
                <span className="text-6xl font-black text-coral-100 dark:text-coral-900/30 leading-none">{step.num}</span>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-2">{step.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mt-2">{step.description}</p>
              </div>
            ))}
          </div>

          {/* Process image placeholder */}
          <div className="mt-16 max-w-4xl mx-auto rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-xl">
            <div className="aspect-[2/1] bg-gradient-to-br from-gray-100 via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-900 flex items-center justify-center">
              <div className="text-center space-y-3 px-8">
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-coral-100 dark:bg-coral-900/30 flex items-center justify-center">
                    <ClipboardCheck className="w-5 h-5 text-coral-500" />
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                  <div className="w-10 h-10 rounded-xl bg-coral-100 dark:bg-coral-900/30 flex items-center justify-center">
                    <Users className="w-5 h-5 text-coral-500" />
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                  <div className="w-10 h-10 rounded-xl bg-coral-100 dark:bg-coral-900/30 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-coral-500" />
                  </div>
                </div>
                <p className="text-sm font-medium text-gray-400 dark:text-gray-500 max-w-sm">
                  Replace with: Illustration showing the project workflow — create, assign, deliver
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-semibold text-coral-500 uppercase tracking-[0.2em] mb-3">Testimonials</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white tracking-tight">
              Loved by design teams
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
                <div className="flex space-x-0.5 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-coral-400 text-coral-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed italic">
                  "{t.quote}"
                </p>
                <div className="flex items-center space-x-3 mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <div className="w-9 h-9 rounded-full bg-coral-100 dark:bg-coral-900/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-coral-600 dark:text-coral-400 font-semibold text-xs">
                      {t.name.split(' ').map((w) => w[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}, {t.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-coral-500 via-coral-500 to-coral-600 px-8 py-16 md:py-20 text-center">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                Ready to align your projects?
              </h2>
              <p className="mt-4 text-coral-100 text-lg">
                Join hundreds of design studios using Puente to deliver projects on time and on budget.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                <Link
                  to="/signup"
                  className="group w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-white text-coral-600 font-semibold rounded-xl hover:bg-gray-50 transition-all shadow-lg shadow-coral-700/20 btn-press text-sm"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 border border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-all text-sm"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 dark:border-gray-800/50 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-coral-500 to-coral-400 flex items-center justify-center">
                <span className="text-white font-bold text-xs">P</span>
              </div>
              <span className="text-sm font-bold text-gray-900 dark:text-white tracking-tight">
                Puente<span className="text-coral-400">.</span>
              </span>
            </div>

            <div className="flex items-center space-x-8">
              <a href="#features" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">How It Works</a>
              <a href="#testimonials" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Testimonials</a>
            </div>

            <p className="text-xs text-gray-400 dark:text-gray-500">
              &copy; {new Date().getFullYear()} Puente. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
