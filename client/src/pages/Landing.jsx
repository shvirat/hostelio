import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import SystemStatusBanner from '../components/ui/SystemStatusBanner.jsx';
import { getHostels } from '../services/api.js';

const features = [
  {
    icon: DoorOpen,
    title: 'Smart Room Allocation',
    description:
      'Browse available rooms with real-time bed counts, floor plans, and amenities with automated allocation rules.',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
  {
    icon: ClipboardCheck,
    title: 'Instant Request Processing',
    description:
      'Wardens and administrators can review, approve, or decline room requests with one click — eliminating paperwork.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    icon: BarChart3,
    title: 'Live Occupancy Tracking',
    description:
      'Monitor total capacity, occupied beds, and real-time vacancies per hostel wing through interactive charts.',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  {
    icon: Shield,
    title: 'Role-Based Security',
    description:
      'Strict JWT authentication and role guards ensure student privacy and protected administrative controls.',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
  },
];

const stats = [
  { value: '500+', label: 'Rooms Managed' },
  { value: '2,500+', label: 'Students Housed' },
  { value: '99.9%', label: 'System Uptime' },
  { value: '< 2 min', label: 'Average Booking Time' },
];

const steps = [
  {
    step: '01',
    title: 'Create Account',
    description: 'Sign up with your university email and complete your student profile.',
  },
  {
    step: '02',
    title: 'Browse Available Rooms',
    description: 'Filter hostels by block, floor, capacity, and available bed slots.',
  },
  {
    step: '03',
    title: 'Submit Booking Request',
    description: 'Select your preferred room and submit your allocation request instantly.',
  },
  {
    step: '04',
    title: 'Allocation & Check-In',
    description: 'Once approved by warden, get your room pass and allocation confirmation.',
  },
];

const Landing = () => {
  const [hostels, setHostels] = useState([]);
  const [isLoadingHostels, setIsLoadingHostels] = useState(true);
  const [hostelError, setHostelError] = useState(null);

  useEffect(() => {
    const fetchLiveHostels = async () => {
      try {
        setIsLoadingHostels(true);
        const res = await getHostels();
        if (res.data?.success) {
          setHostels(res.data.data?.hostels || []);
        }
      } catch (err) {
        console.error('Failed to load hostels:', err);
        setHostelError('Unable to load live hostel blocks from database.');
      } finally {
        setIsLoadingHostels(false);
      }
    };

    fetchLiveHostels();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50 py-16 sm:py-24 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-semibold uppercase tracking-wider mb-6 shadow-xs">
              <Zap className="w-3.5 h-3.5 text-indigo-600" />
              <span>Next-Gen Campus Housing</span>
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
              Hostel Room Booking
              <span className="block text-indigo-600 mt-1">Made Effortless.</span>
            </h1>

            {/* Subtext */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-2xl mx-auto">
              A centralized digital platform replacing manual register books with real-time bed tracking, automated allocation requests, and instant warden approvals.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
              <Link to="/register" className="w-full sm:w-auto">
                <Button size="lg" variant="primary" fullWidth icon={<ArrowRight className="w-4 h-4" />}>
                  Student Registration
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="secondary" fullWidth>
                  Sign In to Portal
                </Button>
              </Link>
            </div>
          </div>

          {/* Phase 2 Integration Pipeline Live Status Banner */}
          <div className="max-w-4xl mx-auto mt-2">
            <SystemStatusBanner />
          </div>
        </div>
      </section>

      {/* Live Hostels from Database Section */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>MongoDB Atlas Synced</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Live Hostel Residences
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Real-time hostel blocks fetched directly from the database through Express REST API.
              </p>
            </div>

            <Badge variant="indigo" dot>
              {hostels.length} Active {hostels.length === 1 ? 'Residence' : 'Residences'}
            </Badge>
          </div>

          {isLoadingHostels ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" />
              <p className="text-xs text-slate-500 font-medium animate-pulse">
                Fetching hostel records from MongoDB Atlas...
              </p>
            </div>
          ) : hostelError ? (
            <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-2">
              <p className="text-sm font-bold text-rose-700">{hostelError}</p>
              <p className="text-xs text-rose-600">
                Please ensure the backend server is running and connected to MongoDB.
              </p>
            </div>
          ) : hostels.length === 0 ? (
            <div className="p-8 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center">
              <p className="text-sm font-semibold text-slate-700">No hostels currently registered</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {hostels.map((hostel) => {
                const availableBeds = (hostel.totalCapacity || 0) - (hostel.occupiedBeds || 0);
                return (
                  <Card key={hostel._id || hostel.code} padding="lg" hover className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="default">{hostel.code}</Badge>
                          <Badge
                            variant={
                              hostel.type === 'Boys'
                                ? 'info'
                                : hostel.type === 'Girls'
                                ? 'secondary'
                                : 'success'
                            }
                          >
                            {hostel.type}
                          </Badge>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 mb-1">{hostel.name}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                        {hostel.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 mb-4 text-xs">
                        <div>
                          <span className="text-slate-400 block font-medium">Total Rooms</span>
                          <span className="font-bold text-slate-800">{hostel.totalRooms} Rooms</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Available Beds</span>
                          <span className="font-bold text-emerald-600">{availableBeds} Available</span>
                        </div>
                      </div>

                      {hostel.amenities && hostel.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {hostel.amenities.slice(0, 3).map((amenity) => (
                            <span
                              key={amenity}
                              className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                            >
                              {amenity}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-mono">
                        ID: {hostel._id ? hostel._id.slice(-6) : 'syncing'}
                      </span>
                      <Link to="/student/rooms">
                        <Button size="xs" variant="ghost" icon={<ArrowRight className="w-3 h-3" />}>
                          Explore
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b border-slate-200 bg-slate-50/50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((item) => (
              <div key={item.label} className="p-4">
                <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600 mb-1 tracking-tight">
                  {item.value}
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl mb-4">
              Everything Needed for Modern Hostels
            </h2>
            <p className="text-base text-slate-600">
              Built with precision for students, hostel wardens, and university administration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} padding="lg" hover className="flex flex-col h-full">
                  <div className={`w-12 h-12 ${item.bg} rounded-xl flex items-center justify-center mb-5 shrink-0`}>
                    <Icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-auto">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl mb-4">
              How Hostelio Works
            </h2>
            <p className="text-base text-slate-600">
              Four streamlined steps from sign-up to key handover.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item) => (
              <div
                key={item.step}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 flex flex-col items-center text-center hover:border-slate-300 transition-colors"
              >
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-bold text-base shadow-xs mb-4">
                  {item.step}
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Student vs Admin Portal Preview */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Student Card */}
            <Card padding="lg" className="border-indigo-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Student Portal</h3>
                    <p className="text-xs text-slate-500">Self-service room booking & status</p>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {[
                    'Search rooms by floor, capacity, and amenities',
                    'Real-time bed availability indicator',
                    'Submit and track room requests with instant status',
                    'Access allocated room pass and hostel details',
                  ].map((text) => (
                    <li key={text} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link to="/register">
                  <Button variant="outline" size="md">
                    Explore Student Access →
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Admin Card */}
            <Card padding="lg" className="bg-slate-900 text-white border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 bg-slate-800 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Warden & Admin Hub</h3>
                    <p className="text-xs text-slate-400">Total capacity management & approvals</p>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {[
                    'Approve or reject student booking applications',
                    'Manage hostels, wings, room types, and bed counts',
                    'Visual occupancy analytics and capacity warnings',
                    'Student directory with full allocation records',
                  ].map((text) => (
                    <li key={text} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link to="/admin/dashboard">
                  <Button variant="secondary" size="md" className="!bg-white !text-slate-900 hover:!bg-slate-100">
                    Open Admin Dashboard →
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="bg-indigo-600 py-16 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Ready to modernise your hostel operations?
          </h2>
          <p className="text-indigo-100 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
            Get started today with Hostelio — easy to deploy, simple to use for students and administrators.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="!bg-white !text-indigo-600 hover:!bg-indigo-50 shadow-md">
                Get Started Now
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="!text-white !border-white/40 hover:!bg-white/10">
                Sign In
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
