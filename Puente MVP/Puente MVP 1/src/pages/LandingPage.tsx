import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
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
  Menu,
  X,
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
    description: 'Assign tasks, track progress, and keep your design team moving together, not in circles.',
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
    description: 'Centralized file management for drawings, specs, and submittals. Always the latest version.',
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
    quote: "Puente replaced three different tools we were using. Now our entire team, from designers to project managers, lives in one place.",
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
    quote: "Finally, a project tool that understands how design firms actually work: phases, submittals, and all.",
    name: 'Emily Park',
    role: 'Project Manager',
    company: 'Atelier Park',
  },
  {
    quote: "We went from missing deadlines constantly to delivering every project on time. The visibility alone is worth it.",
    name: 'David Kim',
    role: 'Senior Designer',
    company: 'Bureau Design Co.',
  },
  {
    quote: "Our clients love the transparency. They can see exactly where their project stands without a single phone call.",
    name: 'Jessica Wong',
    role: 'Studio Director',
    company: 'Lineage Interiors',
  },
  {
    quote: "Onboarding new team members used to take weeks. Now they're productive on day one because everything is so intuitive.",
    name: 'Marcus Rivera',
    role: 'Operations Manager',
    company: 'Meridian Studios',
  },
];

export function LandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Auto-rotate testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const scrollTo = (id: string) => {
    setMobileNavOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-stone-50 overflow-hidden scroll-smooth">
      {/* ── Navigation ── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-stone-50/80 backdrop-blur-lg border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-800 flex items-center justify-center">
              <span className="font-brand italic text-white text-base leading-none">P</span>
            </div>
            <span className="font-brand text-xl italic text-stone-900 tracking-tight">
              Puente<span className="text-orange-800">.</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <button onClick={() => scrollTo('features')} className="text-sm text-stone-600 hover:text-stone-900 transition-colors">Features</button>
            <button onClick={() => scrollTo('how-it-works')} className="text-sm text-stone-600 hover:text-stone-900 transition-colors">How It Works</button>
            <button onClick={() => scrollTo('testimonials')} className="text-sm text-stone-600 hover:text-stone-900 transition-colors">Testimonials</button>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="text-sm font-medium text-stone-700 hover:text-stone-900 transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="text-sm font-medium text-white bg-orange-800 hover:bg-orange-900 px-4 py-2 rounded-md transition-colors"
            >
              Get Started
            </Link>
            <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="md:hidden p-2 rounded-md text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors">
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {/* Mobile nav dropdown */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-stone-200 px-6 py-3 space-y-1 bg-stone-50/95 backdrop-blur-lg">
            <button onClick={() => scrollTo('features')} className="block w-full text-left px-3 py-2 text-sm text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors">Features</button>
            <button onClick={() => scrollTo('how-it-works')} className="block w-full text-left px-3 py-2 text-sm text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors">How It Works</button>
            <button onClick={() => scrollTo('testimonials')} className="block w-full text-left px-3 py-2 text-sm text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors">Testimonials</button>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section className="pt-32 pb-20 md:pt-40 md:pb-32 relative">
        {/* Subtle gradient orb background */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-orange-100/40 via-orange-50/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 mb-8 landing-fade-in">
              <Zap className="w-3.5 h-3.5 text-orange-800" />
              <span className="font-mono text-xs text-orange-800 tracking-wide uppercase">Built for Design Studios</span>
            </div>

            <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl text-stone-900 tracking-tight leading-[1.08] landing-fade-in landing-delay-1">
              Project alignment,
              <br />
              <span className="text-orange-800">beautifully simple.</span>
            </h1>

            <p className="mt-6 text-lg md:text-xl text-stone-500 leading-relaxed max-w-2xl mx-auto landing-fade-in landing-delay-2">
              Puente connects your design team, clients, and contractors in one elegant workspace.
              Track projects from schematic design through construction. No spreadsheets required.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 landing-fade-in landing-delay-3">
              <Link
                to="/signup"
                className="group w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-orange-800 hover:bg-orange-900 text-white font-medium rounded-md transition-colors text-sm"
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#how-it-works"
                className="group w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-stone-200 text-stone-700 font-medium rounded-md hover:border-stone-300 hover:bg-white transition-all text-sm"
              >
                See How It Works
                <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Hero Dashboard Mockup */}
          <div className="mt-16 md:mt-20 max-w-5xl mx-auto landing-fade-in landing-delay-4">
            <div className="relative rounded-lg overflow-hidden border border-stone-200">
              <div className="bg-white p-4 sm:p-6">
                {/* Fake browser bar */}
                <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-stone-100">
                  <div className="flex space-x-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 mx-4 h-6 bg-stone-100 rounded-md" />
                </div>
                {/* Dashboard preview */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  <div className="bg-orange-50 rounded-lg p-3"><div className="font-mono text-lg font-bold text-orange-800">12</div><div className="text-[10px] text-orange-700">Active Projects</div></div>
                  <div className="bg-red-50 rounded-lg p-3"><div className="font-mono text-lg font-bold text-red-700">3</div><div className="text-[10px] text-red-600">Overdue</div></div>
                  <div className="bg-amber-50 rounded-lg p-3"><div className="font-mono text-lg font-bold text-amber-700">7</div><div className="text-[10px] text-amber-600">Pending</div></div>
                  <div className="bg-green-50 rounded-lg p-3"><div className="font-mono text-lg font-bold text-green-700">85%</div><div className="text-[10px] text-green-600">Complete</div></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-stone-50 rounded-lg p-3 space-y-2">
                    <div className="font-mono text-xs text-stone-500 uppercase tracking-wide">Tasks Due Soon</div>
                    {['Select lighting fixtures', 'MEP coordination review', 'Submit DD package'].map((t) => (
                      <div key={t} className="flex items-center space-x-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-800" /><span className="text-[11px] text-stone-600">{t}</span></div>
                    ))}
                  </div>
                  <div className="bg-stone-50 rounded-lg p-3 space-y-2">
                    <div className="font-mono text-xs text-stone-500 uppercase tracking-wide">Recent Activity</div>
                    {['Sarah approved floor plan', 'Michael updated budget', 'Emily completed task'].map((t) => (
                      <div key={t} className="flex items-center space-x-2"><div className="w-1.5 h-1.5 rounded-full bg-green-700" /><span className="text-[11px] text-stone-600">{t}</span></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trusted By (Scrolling Marquee) ── */}
      <section className="py-16 border-y border-stone-200 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-center font-mono text-xs text-stone-400 uppercase tracking-[0.2em] mb-10">
            Trusted by leading design studios
          </p>
        </div>
        <div className="relative">
          <div className="flex animate-marquee space-x-12 whitespace-nowrap">
            {[...Array(2)].flatMap((_, dup) =>
              ['Studio Forma', 'Torres + Associates', 'Atelier Park', 'Bureau Design Co.', 'Lineage Interiors', 'Meridian Studios', 'BuiltForm Group', 'Horizon Interiors'].map(
                (name) => (
                  <span
                    key={`${dup}-${name}`}
                    className="font-serif text-base text-stone-300 tracking-tight select-none flex-shrink-0"
                  >
                    {name}
                  </span>
                )
              )
            )}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 md:py-32 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="font-mono text-xs text-orange-800 uppercase tracking-[0.2em] mb-3">Features</p>
            <h2 className="font-serif text-3xl md:text-4xl text-stone-900 tracking-tight">
              Everything your studio needs
            </h2>
            <p className="mt-4 text-stone-500 leading-relaxed">
              Purpose-built for architecture and interior design teams who demand clarity across every phase of the project lifecycle.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feat, i) => (
              <div
                key={feat.title}
                className="group p-5 rounded-lg border border-stone-200 hover:border-orange-200 bg-white hover:bg-orange-50/30 transition-all duration-300"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center mb-4 group-hover:bg-orange-100 transition-colors">
                  <feat.icon className="w-5 h-5 text-orange-800" />
                </div>
                <h3 className="font-serif text-lg text-stone-900 mb-2">{feat.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-24 md:py-32 bg-stone-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="font-mono text-xs text-orange-800 uppercase tracking-[0.2em] mb-3">How It Works</p>
            <h2 className="font-serif text-3xl md:text-4xl text-stone-900 tracking-tight">
              From chaos to clarity in three steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {steps.map((step) => (
              <div key={step.num} className="relative text-center md:text-left">
                <span className="font-mono text-6xl font-bold text-orange-200 leading-none">{step.num}</span>
                <h3 className="font-serif text-lg text-stone-900 mt-2">{step.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed mt-2">{step.description}</p>
              </div>
            ))}
          </div>

          {/* Process illustration with stagger animation */}
          <div className="mt-16 max-w-4xl mx-auto rounded-lg overflow-hidden border border-stone-200 bg-white">
            <div className="aspect-[2/1] flex items-center justify-center p-8">
              <svg viewBox="0 0 800 300" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Step 1: Create */}
                <g className="workflow-step workflow-step-1">
                  <rect x="50" y="80" width="180" height="140" rx="12" fill="#FFF7ED" stroke="#9A3412" strokeWidth="2" />
                  <rect x="70" y="100" width="100" height="10" rx="5" fill="#FDBA74" />
                  <rect x="70" y="120" width="140" height="6" rx="3" fill="#E7E5E4" />
                  <rect x="70" y="135" width="120" height="6" rx="3" fill="#E7E5E4" />
                  <rect x="70" y="150" width="80" height="6" rx="3" fill="#E7E5E4" />
                  <rect x="70" y="175" width="60" height="24" rx="6" fill="#9A3412" />
                  <text x="100" y="192" fill="white" fontSize="10" fontFamily="system-ui" fontWeight="500">Create</text>
                  <circle cx="140" cy="45" r="28" fill="#FFF7ED" stroke="#9A3412" strokeWidth="2" />
                  <path d="M130 45h20M140 35v20" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
                </g>
                {/* Arrow 1 */}
                <g className="workflow-arrow workflow-arrow-1">
                  <path d="M250 150h80" stroke="#D6D3D1" strokeWidth="2" strokeDasharray="6 4" />
                  <path d="M325 145l10 5-10 5" fill="#D6D3D1" />
                </g>
                {/* Step 2: Assign */}
                <g className="workflow-step workflow-step-2">
                  <rect x="350" y="80" width="180" height="140" rx="12" fill="#FFF7ED" stroke="#9A3412" strokeWidth="2" />
                  <circle cx="390" cy="115" r="15" fill="#FDBA74" />
                  <circle cx="415" cy="115" r="15" fill="#FED7AA" />
                  <circle cx="440" cy="115" r="15" fill="#FFEDD5" />
                  <rect x="370" y="145" width="140" height="6" rx="3" fill="#E7E5E4" />
                  <rect x="370" y="160" width="100" height="6" rx="3" fill="#E7E5E4" />
                  <rect x="370" y="175" width="60" height="24" rx="6" fill="#9A3412" />
                  <text x="400" y="192" fill="white" fontSize="10" fontFamily="system-ui" fontWeight="500">Assign</text>
                  <circle cx="440" cy="45" r="28" fill="#FFF7ED" stroke="#9A3412" strokeWidth="2" />
                  <path d="M430 42a5 5 0 1 1 10 0v2h-10v-2zM435 50v-3M440 50c0-3 5-3 5 0v3h-10v-3c0-3 5-3 5 0" stroke="#9A3412" strokeWidth="1.5" strokeLinecap="round" />
                </g>
                {/* Arrow 2 */}
                <g className="workflow-arrow workflow-arrow-2">
                  <path d="M550 150h80" stroke="#D6D3D1" strokeWidth="2" strokeDasharray="6 4" />
                  <path d="M625 145l10 5-10 5" fill="#D6D3D1" />
                </g>
                {/* Step 3: Deliver */}
                <g className="workflow-step workflow-step-3">
                  <rect x="650" y="80" width="180" height="140" rx="12" fill="#FFF7ED" stroke="#9A3412" strokeWidth="2" />
                  <rect x="670" y="100" width="140" height="8" rx="4" fill="#E7E5E4" />
                  <rect x="670" y="100" width="120" height="8" rx="4" fill="#22C55E" className="progress-bar" />
                  <text x="670" y="128" fill="#78716C" fontSize="10" fontFamily="system-ui">Progress: 85%</text>
                  <rect x="670" y="145" width="140" height="6" rx="3" fill="#E7E5E4" />
                  <rect x="670" y="160" width="100" height="6" rx="3" fill="#E7E5E4" />
                  <rect x="670" y="175" width="60" height="24" rx="6" fill="#16A34A" />
                  <text x="700" y="192" fill="white" fontSize="10" fontFamily="system-ui" fontWeight="500">Done</text>
                  <circle cx="740" cy="45" r="28" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
                  <path d="M728 45l8 8 16-16" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                {/* Labels */}
                <text x="140" y="260" fill="#78716C" fontSize="14" fontFamily="system-ui" fontWeight="600" textAnchor="middle" className="workflow-label workflow-label-1">Create Project</text>
                <text x="440" y="260" fill="#78716C" fontSize="14" fontFamily="system-ui" fontWeight="600" textAnchor="middle" className="workflow-label workflow-label-2">Assign &amp; Align</text>
                <text x="740" y="260" fill="#78716C" fontSize="14" fontFamily="system-ui" fontWeight="600" textAnchor="middle" className="workflow-label workflow-label-3">Deliver On Time</text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials Carousel ── */}
      <section id="testimonials" className="py-24 md:py-32 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="font-mono text-xs text-orange-800 uppercase tracking-[0.2em] mb-3">Testimonials</p>
            <h2 className="font-serif text-3xl md:text-4xl text-stone-900 tracking-tight">
              Loved by design teams
            </h2>
          </div>

          <div className="relative max-w-2xl mx-auto">
            <div className="overflow-hidden relative h-[280px]">
              {testimonials.map((t, i) => (
                <div
                  key={t.name}
                  className={`absolute inset-0 transition-all duration-700 ease-out ${
                    i === activeTestimonial 
                      ? 'opacity-100 translate-x-0' 
                      : i < activeTestimonial || (activeTestimonial === 0 && i === testimonials.length - 1)
                        ? 'opacity-0 -translate-x-full'
                        : 'opacity-0 translate-x-full'
                  }`}
                >
                  <div className="p-8 rounded-lg border border-stone-200 bg-white text-center">
                    <div className="flex justify-center space-x-0.5 mb-6">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className="w-5 h-5 fill-orange-400 text-orange-400" />
                      ))}
                    </div>
                    <p className="font-serif text-lg text-stone-600 leading-relaxed italic">
                      "{t.quote}"
                    </p>
                    <div className="flex items-center justify-center space-x-3 mt-8">
                      <div className="w-11 h-11 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-orange-800 font-medium text-sm">
                          {t.name.split(' ').map((w) => w[0]).join('')}
                        </span>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-stone-900">{t.name}</p>
                        <p className="text-xs text-stone-500">{t.role}, {t.company}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Dots */}
            <div className="flex justify-center space-x-2 mt-6">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTestimonial(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === activeTestimonial ? 'bg-orange-800 w-6' : 'bg-stone-300 hover:bg-stone-400'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="relative rounded-lg overflow-hidden bg-orange-800 px-8 py-16 md:py-20 text-center">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative max-w-2xl mx-auto">
              <h2 className="font-serif text-3xl md:text-4xl text-white tracking-tight">
                Ready to align your projects?
              </h2>
              <p className="mt-4 text-orange-100 text-lg">
                Join hundreds of design studios using Puente to deliver projects on time and on budget.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                <Link
                  to="/signup"
                  className="group w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-white text-orange-800 font-medium rounded-md hover:bg-stone-50 transition-all text-sm"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 border border-white/30 text-white font-medium rounded-md hover:bg-white/10 transition-all text-sm"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-stone-200 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-orange-800 flex items-center justify-center">
                <span className="font-brand italic text-white text-sm leading-none">P</span>
              </div>
              <span className="font-brand text-sm text-stone-900 tracking-tight italic">
                Puente<span className="text-orange-800">.</span>
              </span>
            </div>

            <div className="flex items-center space-x-8">
              <a href="#features" className="text-sm text-stone-500 hover:text-stone-900 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-stone-500 hover:text-stone-900 transition-colors">How It Works</a>
              <a href="#testimonials" className="text-sm text-stone-500 hover:text-stone-900 transition-colors">Testimonials</a>
            </div>

            <p className="text-xs text-stone-400">
              &copy; {new Date().getFullYear()} Puente. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
