import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Users,
  DoorOpen,
  ArrowRight,
  Sparkles,
  Shield,
  Layers,
  GraduationCap,
  AlertCircle,
  LogIn,
  CheckCircle2,
  Search,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { getHostels, getBookingSessionStatus } from '../services/api.js';

const PublicHostels = () => {
  const [hostels, setHostels] = useState([]);
  const [isSessionOpen, setIsSessionOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedGenderTab, setSelectedGenderTab] = useState('all'); // 'all' | 'male' | 'female'
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchHostelsData = async () => {
      try {
        setIsLoading(true);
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
        console.error('Failed to load hostels:', err);
        setErrorMessage('Unable to load residential blocks from database.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHostelsData();
  }, []);

  const filteredHostels = useMemo(() => {
    return hostels.filter((h) => {
      const g = (h.gender || (h.type === 'Girls' ? 'female' : 'male')).toLowerCase();
      const matchesGender = selectedGenderTab === 'all' || g === selectedGenderTab;
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        h.name?.toLowerCase().includes(q) ||
        h.code?.toLowerCase().includes(q) ||
        h.location?.toLowerCase().includes(q);
      return matchesGender && matchesSearch;
    });
  }, [hostels, selectedGenderTab, searchTerm]);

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

      {/* HERO HEADER */}
      <section className="relative bg-radial from-indigo-900/10 via-slate-50 to-slate-50 py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-indigo-700 border border-indigo-200/80 text-xs font-bold uppercase tracking-wider shadow-xs">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Campus Residential Directory</span>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            University Residential Halls & Blocks
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Explore on-campus housing facilities, floor layouts, and live vacancies. Sign in with your student account to apply for a room.
          </p>

          {/* Quick Metrics */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Wings</span>
              <p className="text-lg font-extrabold text-slate-900">{hostels.length} Active</p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Capacity</span>
              <p className="text-lg font-extrabold text-slate-900">{totalBeds} Beds</p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-emerald-600">Available Beds</span>
              <p className="text-lg font-extrabold text-emerald-600">{totalVacant} Vacancies</p>
            </div>
            <div className="p-3 bg-white/80 backdrop-blur-xs rounded-2xl border border-slate-200/80 shadow-2xs text-center">
              <span className="text-[10px] uppercase font-bold text-indigo-600">Allocation</span>
              <p className="text-lg font-extrabold text-indigo-600">Digital Pass</p>
            </div>
          </div>
        </div>
      </section>

      {/* DIRECTORY LISTING */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            {/* Search Input */}
            <div className="relative flex-1 w-full sm:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by hostel name, code, or campus zone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
              />
            </div>

            {/* Gender Filter Buttons */}
            <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setSelectedGenderTab('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedGenderTab === 'all'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Blocks
              </button>
              <button
                type="button"
                onClick={() => setSelectedGenderTab('male')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedGenderTab === 'male'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Boys Hostels
              </button>
              <button
                type="button"
                onClick={() => setSelectedGenderTab('female')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedGenderTab === 'female'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Girls Hostels
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" />
              <p className="text-xs text-slate-500 font-medium animate-pulse">
                Loading campus residences from database...
              </p>
            </div>
          ) : errorMessage ? (
            <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl text-center space-y-2 max-w-lg mx-auto">
              <p className="text-sm font-bold text-rose-700">{errorMessage}</p>
              <p className="text-xs text-rose-600">Please verify backend server status.</p>
            </div>
          ) : filteredHostels.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-slate-200 rounded-3xl bg-white space-y-2">
              <DoorOpen className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-base font-bold text-slate-800">No hostel blocks match your search</p>
              <p className="text-xs text-slate-500">Try adjusting your keyword or category filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredHostels.map((hostel) => {
                const available = (hostel.totalCapacity || 0) - (hostel.occupiedBeds || 0);
                const occupancyRate =
                  hostel.totalCapacity > 0
                    ? Math.round(((hostel.occupiedBeds || 0) / hostel.totalCapacity) * 100)
                    : 0;
                const isFemale = hostel.gender === 'female' || hostel.type === 'Girls';

                return (
                  <Card
                    key={hostel._id}
                    padding="none"
                    className="flex flex-col justify-between overflow-hidden border-slate-200/90 hover:border-indigo-300 hover:shadow-lg transition-all group bg-white"
                  >
                    <div className="p-6 space-y-4">
                      {/* Code & Gender */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
                            {hostel.code}
                          </span>
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {hostel.name}
                          </h3>
                        </div>
                        <Badge variant={isFemale ? 'rose' : 'indigo'}>
                          {isFemale ? 'Girls Block' : 'Boys Block'}
                        </Badge>
                      </div>

                      {/* Location */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{hostel.location || 'University Main Campus'}</span>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {hostel.description || 'Modern residential facility equipped with all student conveniences.'}
                      </p>

                      {/* Batch Eligibility Tag */}
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] font-semibold text-indigo-700">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>
                          Eligible: {hostel.allowedYears?.map((y) => `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'}Y`).join(', ') || 'All Batches'}
                        </span>
                      </div>

                      {/* Real-Time Capacity Strip */}
                      <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400">Rooms</span>
                          <p className="text-sm font-bold text-slate-800">{hostel.totalRooms || 0}</p>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400">Total Beds</span>
                          <p className="text-sm font-bold text-slate-800">{hostel.totalCapacity || 0}</p>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-emerald-600">Vacant</span>
                          <p className="text-sm font-extrabold text-emerald-600">{Math.max(0, available)}</p>
                        </div>
                      </div>

                      {/* Occupancy Rate Bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                          <span>Occupancy Rate</span>
                          <span className="text-slate-800">{occupancyRate}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              occupancyRate >= 90
                                ? 'bg-rose-500'
                                : occupancyRate >= 60
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${occupancyRate}%` }}
                          />
                        </div>
                      </div>

                      {/* Amenities Pills */}
                      {hostel.amenities && hostel.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {hostel.amenities.slice(0, 4).map((a) => (
                            <span
                              key={a}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-medium text-slate-600"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Footer */}
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Status: <strong className="text-emerald-600">Active</strong>
                      </span>
                      <Link to="/login">
                        <Button size="sm" variant="primary" icon={<LogIn className="w-3.5 h-3.5" />}>
                          Login to Book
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

      {/* CTA SECTION */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 py-16 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to secure your room?
          </h2>
          <p className="text-indigo-200 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Create an account in 2 minutes or sign in to submit your room reservation for the upcoming semester.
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

export default PublicHostels;
