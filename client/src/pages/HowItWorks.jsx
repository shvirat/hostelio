import { Link } from 'react-router-dom';
import {
  Zap,
  Users,
  Building2,
  DoorOpen,
  CreditCard,
  ClipboardCheck,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
  Sparkles,
  Lock,
  Clock,
  Layers,
  HelpCircle,
  FileCheck,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';

const workflowSteps = [
  {
    step: '01',
    title: 'Login or Register Profile',
    desc: 'Create your student account with your verified university email, gender, and academic batch (1st, 2nd, 3rd, or 4th Year).',
    detail: 'Your gender and academic year are stored securely to automatically determine which campus residential blocks and floors you can access.',
    icon: Users,
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
  {
    step: '02',
    title: 'View Eligible Hostels',
    desc: 'Browse residential halls that match your institutional gender policy (Boys Hostels for male students, Girls Hostels for female students).',
    detail: 'The system automatically filters out wings that are restricted to other cohorts or undergoing maintenance.',
    icon: Building2,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    step: '03',
    title: 'Choose Hostel & Floor',
    desc: 'Explore floor plans and batch-specific floor restrictions configured by the college administration.',
    detail: 'Certain floors are designated for specific academic batches to foster focused study environments.',
    icon: Layers,
    color: 'text-cyan-600',
    bg: 'bg-cyan-50',
  },
  {
    step: '04',
    title: 'Select Available Room',
    desc: 'Check live bed availability, room layouts (Single to Four-Bed), and semester fees.',
    detail: 'Same-Year Rule: Empty rooms can be chosen by any eligible student, establishing the room’s cohort. Subsequent beds in that room are reserved for that same academic batch.',
    icon: DoorOpen,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    step: '05',
    title: 'Enter Payment Details',
    desc: 'Pay your semester fee through university-approved banking channels and input your Transaction ID or UTR reference.',
    detail: 'Supports UPI (Google Pay, PhonePe, Paytm), Net Banking / IMPS / NEFT, and Accounts Office Cash desk receipts.',
    icon: CreditCard,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
  },
  {
    step: '06',
    title: 'Submit Booking Request',
    desc: 'Review your application summary and submit your room reservation for official verification.',
    detail: 'Track your pending application status in real-time on your student dashboard.',
    icon: FileCheck,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  {
    step: '07',
    title: 'Warden Review & Audit',
    desc: 'The assigned hostel warden inspects your payment transaction reference and confirms bed availability.',
    detail: 'Administrative review ensures financial transparency and prevents duplicate or conflicting room claims.',
    icon: ClipboardCheck,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  {
    step: '08',
    title: 'Room Allocation & Pass Handover',
    desc: 'Upon approval, your bed is officially allocated and your digital Room Pass is generated immediately.',
    detail: 'Present your verified digital Room Pass at the hostel reception desk during move-in for instant key handover.',
    icon: CheckCircle2,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
];

const institutionalRules = [
  {
    title: 'Gender-Segregated Residence Policy',
    desc: 'Male and female students are restricted to their respective residential blocks in accordance with campus residence regulations.',
    icon: ShieldCheck,
  },
  {
    title: 'Same-Year Roommate Cohorts',
    desc: 'All residents occupying a shared multi-seater room must belong to the exact same academic batch (1st, 2nd, 3rd, or 4th Year).',
    icon: GraduationCap,
  },
  {
    title: 'Admin Booking Session Window',
    desc: 'Room applications can only be submitted when the master booking session is opened by college administration.',
    icon: Clock,
  },
  {
    title: 'Verified Financial References',
    desc: 'Every allocation requires an official transaction reference or university accounts receipt before bed approval.',
    icon: CreditCard,
  },
];

const HowItWorks = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full overflow-x-hidden font-sans">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-radial from-indigo-900/10 via-slate-50 to-slate-50 py-16 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-indigo-700 border border-indigo-200/80 text-xs font-bold uppercase tracking-wider shadow-xs">
            <Zap className="w-3.5 h-3.5 text-indigo-600" />
            <span>Transparent Allocation Workflow</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            How Campus Hostel Booking Works
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
            From initial registration to physical key handover, our streamlined 8-step digital pipeline ensures fair, transparent, and policy-compliant room allocations.
          </p>
        </div>
      </section>

      {/* STEP-BY-STEP PROCESS SECTION */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Step-by-Step Allocation Pipeline
            </h2>
            <p className="text-sm text-slate-500">
              Follow the journey from profile creation to receiving your digital Room Pass.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-indigo-300 hover:bg-white hover:shadow-lg transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black text-slate-300 group-hover:text-indigo-600 transition-colors">
                        {item.step}
                      </span>
                      <div className={`w-10 h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center font-bold shadow-2xs`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>

                  <div className="p-3 bg-white group-hover:bg-indigo-50/40 rounded-xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                    <strong className="text-slate-700 block mb-0.5">Policy Note:</strong>
                    {item.detail}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INSTITUTIONAL RULES HIGHLIGHT */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Campus Governance</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Institutional Allocation Rules
            </h2>
            <p className="text-sm text-slate-500">
              Our automated backend enforces these four fundamental principles on every booking.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {institutionalRules.map((rule) => {
              const Icon = rule.icon;
              return (
                <Card key={rule.title} padding="lg" hover className="bg-white flex flex-col justify-between space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{rule.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{rule.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA FOOTER STRIP */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 py-16 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to apply for your campus room?
          </h2>
          <p className="text-indigo-200 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Register your student account or sign in to explore vacant rooms matching your academic cohort.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="!bg-white !text-indigo-900 hover:!bg-indigo-50 shadow-md">
                Student Registration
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

export default HowItWorks;
