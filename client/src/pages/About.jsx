import { Link } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Zap,
  Users,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Lock,
  Clock,
  Layers,
  Heart,
  Award,
  BookOpen,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';

const coreValues = [
  {
    icon: ShieldCheck,
    title: '100% Policy Transparency',
    description: 'Automated server-side verification ensures every allocation adheres strictly to university bylaws, batch matching, and gender-segregated residence rules.',
  },
  {
    icon: Zap,
    title: 'Zero Paperwork & Queues',
    description: 'Eliminates paper-based application registers, chaotic physical lineups, and multi-day waiting periods for room confirmation.',
  },
  {
    icon: Users,
    title: 'Fair Batch & Cohort Harmony',
    description: 'Same-year roommate matching guarantees that multi-seater rooms are occupied by students sharing the same academic curriculum and exam schedules.',
  },
  {
    icon: Award,
    title: 'Institutional Financial Auditing',
    description: 'Every allocated room requires an official transaction reference (UPI, Bank Transfer, or Accounts Desk receipt) signed off by the hostel warden.',
  },
];

const About = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full overflow-x-hidden font-sans">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative bg-radial from-indigo-900/10 via-slate-50 to-slate-50 py-16 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-indigo-700 border border-indigo-200/80 text-xs font-bold uppercase tracking-wider shadow-xs">
            <Building2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Campus Residence Management</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Digitizing University Residential Life
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Hostelio is our university’s purpose-built hostel allocation and infrastructure management platform, designed to provide students, wardens, and administrators with a fair, transparent, and seamless living experience.
          </p>
        </div>
      </section>

      {/* WHY THE SYSTEM EXISTS */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                <span>Our Mission</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Why We Built Hostelio for Our Campus
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                Historically, campus hostel allocation depended on physical noticeboards, paper slips, manual ledger entries, and long queues at the warden’s office. This caused administrative bottlenecks, record discrepancies, and student anxiety during the start of every academic term.
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                Hostelio replaces the entire manual process with an automated, rule-driven digital pipeline. From gender-based hostel scoping and cohort-synchronized roommate allocation to warden payment auditing and digital pass generation, every step is transparent and immediate.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-2">
                <p className="text-3xl font-black text-indigo-600">100%</p>
                <p className="text-sm font-bold text-slate-900">Digital Allocation</p>
                <p className="text-xs text-slate-500">Zero physical queues or paper tokens during room allocation.</p>
              </div>
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-2">
                <p className="text-3xl font-black text-emerald-600">&lt; 2 min</p>
                <p className="text-sm font-bold text-slate-900">Instant Application</p>
                <p className="text-xs text-slate-500">Fast self-service room selection and payment reference submission.</p>
              </div>
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-2">
                <p className="text-3xl font-black text-amber-600">Real-Time</p>
                <p className="text-sm font-bold text-slate-900">Occupancy Sync</p>
                <p className="text-xs text-slate-500">Live bed vacancies synchronized directly with database records.</p>
              </div>
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-2">
                <p className="text-3xl font-black text-rose-600">Secure</p>
                <p className="text-sm font-bold text-slate-900">Institutional Governance</p>
                <p className="text-xs text-slate-500">Strict role guards for students, wardens, and college admin.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE VALUES & PILLARS */}
      <section className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Core Principles of Campus Housing
            </h2>
            <p className="text-sm text-slate-500">
              The fundamental standards guiding our system design and residence operations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coreValues.map((val) => {
              const Icon = val.icon;
              return (
                <Card key={val.title} padding="lg" hover className="bg-white flex flex-col justify-between space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{val.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{val.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 py-16 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Join the Campus Residential Community
          </h2>
          <p className="text-indigo-200 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Sign up today to explore hostel blocks and apply for your room for the coming academic semester.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="!bg-white !text-indigo-900 hover:!bg-indigo-50 shadow-md">
                Create Student Account
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="!text-white !border-white/30 hover:!bg-white/10">
                Sign In to Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
