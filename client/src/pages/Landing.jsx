import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Zap,
  Users,
  ArrowRight,
  CheckCircle2,
  DoorOpen,
  ClipboardCheck,
  BarChart3,
  Building2,
  Bed,
  Sparkles,
  Wifi,
  Lock,
  Layers,
  GraduationCap,
  CreditCard,
  Clock,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  Info,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import SystemStatusBanner from '../components/ui/SystemStatusBanner.jsx';
import { getHostels, getBookingSessionStatus } from '../services/api.js';

const coreHighlights = [
  {
    icon: ShieldCheck,
    title: 'Gender-Segregated Residences',
    description: 'Strict institutional residence policies ensure male and female students only access their respective eligible hostel blocks.',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50 border-indigo-100',
  },
  {
    icon: GraduationCap,
    title: 'Same-Year Batch Cohorts',
    description: 'Automated roommate matching policy guarantees multi-seater rooms are shared exclusively by students of the same academic batch.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50 border-emerald-100',
  },
  {
    icon: Clock,
    title: 'Admin Booking Session Control',
    description: 'Centralized administrative master control to open and close room application windows for academic terms and cohorts.',
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-100',
  },
  {
    icon: CreditCard,
    title: 'Integrated Payment Verification',
    description: 'Submit digital UPI or bank transfer transaction reference numbers for immediate warden and accounts review.',
    color: 'text-rose-600',
    bg: 'bg-rose-50 border-rose-100',
  },
];

const lifecycleSteps = [
  {
    step: '01',
    title: 'Register & Match Profile',
    desc: 'Sign up with your university email, academic batch (1st - 4th Year), and gender to instantly unlock eligible residential wings.',
    icon: Users,
  },
  {
    step: '02',
    title: 'Explore & Choose Room',
    desc: 'Browse live vacancies, floor plans, room configurations (Single to Four-Bed), and semester fees matching your cohort.',
    icon: DoorOpen,
  },
  {
    step: '03',
    title: 'Submit Payment Reference',
    desc: 'Provide your college payment receipt or UPI transaction ID directly with your booking application.',
    icon: CreditCard,
  },
  {
    step: '04',
    title: 'Warden Review & Room Pass',
    desc: 'Upon verification by your hostel warden, receive your verified digital Room Allocation Pass for check-in.',
    icon: ClipboardCheck,
  },
];

const faqs = [
  {
    q: 'How does gender-based hostel assignment work?',
    a: 'During student registration, your gender is verified. The system automatically scopes available residential blocks so female students only access Girls Hostels and male students access Boys Hostels.',
  },
  {
    q: 'Can students from different years share a room?',
    a: 'No. To maintain optimal study schedules and academic harmony, our server-enforced same-year rule ensures that all occupants of a multi-seater room belong to the same academic batch.',
  },
  {
    q: 'What payment details are required when requesting a room?',
    a: 'You can pay the semester hostel fee via your preferred official university method (UPI, Net Banking, or Accounts Desk) and simply input the Transaction ID / Reference Number into your request form.',
  },
  {
    q: 'What happens when the Booking Session is closed by administration?',
    a: 'When the Admin closes the booking session, you can still view hostel specifications and room layouts, but new application submissions are temporarily paused until the next window opens.',
  },
];

const Landing = () => {
  const [hostels, setHostels] = useState([]);
  const [isSessionOpen, setIsSessionOpen] = useState(true);
  const [isLoadingHostels, setIsLoadingHostels] = useState(true);
  const [hostelError, setHostelError] = useState(null);
  const [selectedGenderTab, setSelectedGenderTab] = useState('all'); // 'all' | 'male' | 'female'
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoadingHostels(true);
        const [hostelsRes, sessionRes] = await Promise.all([
          getHostels(),
          getBookingSessionStatus(),
        ]);

        if (hostelsRes.data?.success) {
          setHostels(hostelsRes.data.data?.hostels || []);
        }
        if (sessionRes.data?.success) {
          setIsSessionOpen(!!sessionRes.data.data?.bookingSessionOpen);
        }
      } catch (err) {
        console.error('Failed to load landing data:', err);
        setHostelError('Unable to load live hostel blocks from database.');
      } finally {
        setIsLoadingHostels(false);
      }
    };

    fetchInitialData();
  }, []);

  const filteredHostels = useMemo(() => {
    if (selectedGenderTab === 'all') return hostels;
    return hostels.filter((h) => {
      const g = (h.gender || (h.type === 'Girls' ? 'female' : 'male')).toLowerCase();
      return g === selectedGenderTab;
    });
  }, [hostels, selectedGenderTab]);

  const totalBeds = useMemo(() => {
    return hostels.reduce((acc, h) => acc + (h.totalCapacity || 0), 0);
  }, [hostels]);

  const totalOccupied = useMemo(() => {
    return hostels.reduce((acc, h) => acc + (h.occupiedBeds || 0), 0);
  }, [hostels]);

  const totalVacant = useMemo(() => {
    return Math.max(0, totalBeds - totalOccupied);
  }, [totalBeds, totalOccupied]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full overflow-x-hidden font-sans">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-radial from-indigo-900/10 via-slate-50 to-slate-50 pt-12 pb-20 sm:pt-16 sm:pb-28">
        {/* Glow ambient circles */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute top-1/3 -left-20 w-72 h-72 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute top-1/4 -right-20 w-80 h-80 bg-indigo-600/10 blur-3xl rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {/* Live Session & Badge Pill */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Badge variant={isSessionOpen ? 'success' : 'danger'} dot>
                {isSessionOpen ? 'Booking Session OPEN' : 'Booking Session CLOSED'}
              </Badge>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Smart, Transparent
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-900 mt-1">
                Hostel Room Allocation.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
              A modern digital accommodation management system designed specifically for our university campus — featuring real-time bed tracking, batch-synchronized rooming, and instant warden approvals.
            </p>

            {/* Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link to="/register" className="w-full sm:w-auto">
                <Button size="lg" variant="primary" fullWidth icon={<ArrowRight className="w-4 h-4" />}>
                  Student Registration
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="secondary" fullWidth icon={<Lock className="w-4 h-4" />}>
                  Access Portal Login
                </Button>
              </Link>
            </div>

            {/* Quick Live Stats Pill Strip */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              <div className="p-3 bg-white/80 backdrop-blur-xs rounded-2xl border border-slate-200/80 shadow-2xs text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Wings</span>
                <p className="text-lg font-extrabold text-slate-900">{hostels.length || 3} Blocks</p>
              </div>
              <div className="p-3 bg-white/80 backdrop-blur-xs rounded-2xl border border-slate-200/80 shadow-2xs text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Capacity</span>
                <p className="text-lg font-extrabold text-slate-900">{totalBeds || 55}+ Beds</p>
              </div>
              <div className="p-3 bg-white/80 backdrop-blur-xs rounded-2xl border border-slate-200/80 shadow-2xs text-center">
                <span className="text-[10px] uppercase font-bold text-emerald-600">Vacant Now</span>
                <p className="text-lg font-extrabold text-emerald-600">{totalVacant || 27} Beds</p>
              </div>
              <div className="p-3 bg-white/80 backdrop-blur-xs rounded-2xl border border-slate-200/80 shadow-2xs text-center">
                <span className="text-[10px] uppercase font-bold text-indigo-600">Allocation</span>
                <p className="text-lg font-extrabold text-indigo-600">Digital Pass</p>
              </div>
            </div>
          </div>

          {/* Integration Pipeline Verification Bar */}
          <div className="max-w-4xl mx-auto mt-12">
            <SystemStatusBanner />
          </div>
        </div>
      </section>

      

      {/* INSTITUTIONAL PILLARS & FEATURES */}
      <section className="py-20 sm:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Built for College Governance</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Enterprise Control & Student Security
            </h2>
            <p className="text-base text-slate-600">
              Designed from the ground up to respect university residence bylaws, academic cohorts, and financial auditing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coreHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} padding="lg" hover className="flex flex-col h-full bg-white">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 shrink-0 border ${item.bg}`}>
                    <Icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-auto">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4-STEP HOW IT WORKS LIFECYCLE */}
      <section className="py-20 sm:py-24 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
              <Zap className="w-4 h-4" />
              <span>Simple 4-Step Allocation</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              From Registration to Room Pass
            </h2>
            <p className="text-base text-slate-600">
              No paper forms or manual registers. Experience instant digital room provisioning.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {lifecycleSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 flex flex-col space-y-4 hover:border-indigo-300 hover:bg-white hover:shadow-md transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-slate-300 group-hover:text-indigo-600 transition-colors">
                      {item.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h4 className="text-base font-bold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PORTALS SPLIT (STUDENT vs WARDEN & ADMIN) */}
      <section className="py-20 sm:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Student Card */}
            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Student Self-Service Portal</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Browse real-time bed vacancies matching your gender and academic year. Submit room applications with payment references and generate digital check-in passes.
                </p>
                <ul className="space-y-2.5 pt-2">
                  {[
                    'Instant gender & academic cohort room matching',
                    'Direct payment receipt & UTR reference submission',
                    'Live booking review updates & email notifications',
                    'Digital Room Allocation Pass with allocated bed number',
                  ].map((text) => (
                    <li key={text} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 flex items-center gap-3">
                <Link to="/register">
                  <Button variant="primary" size="md" icon={<ArrowRight className="w-4 h-4" />}>
                    Student Registration
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="md">
                    Student Login
                  </Button>
                </Link>
              </div>
            </div>

            {/* Warden & Admin Card */}
            <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-extrabold text-white tracking-tight">Warden & Administrative Hub</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Master control for hostel infrastructure, bulk floor & room generation, payment verification, and room allocations.
                </p>
                <ul className="space-y-2.5 pt-2">
                  {[
                    'One-click bulk room generation (20+ rooms in seconds)',
                    'Verify student UPI / bank transfer receipts with 1-click approval',
                    'Master Booking Session Start / Stop switch',
                    'Complete student resident rosters & vacancy analytics',
                  ].map((text) => (
                    <li key={text} className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 flex items-center gap-3">
                <Link to="/login">
                  <Button size="md" className="!bg-white !text-slate-900 hover:!bg-slate-100" icon={<Lock className="w-4 h-4" />}>
                    Warden & Admin Login
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section className="py-20 sm:py-24 bg-white border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Campus Housing Policies</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-500">
              Clear guidelines on room applications, roommate rules, and booking sessions.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-slate-50 border border-slate-200/80 rounded-2xl overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-left font-bold text-slate-900 text-sm cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 py-16 sm:py-20 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to secure your campus room?
          </h2>
          <p className="text-indigo-200 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Create your student account in under 2 minutes and check live bed vacancies matching your academic batch.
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

export default Landing;
