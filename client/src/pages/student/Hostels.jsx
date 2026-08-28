import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Users,
  DoorOpen,
  ArrowRight,
  Search,
  CheckCircle2,
  Sparkles,
  Shield,
  Layers,
  Info,
  AlertCircle,
  Power,
  GraduationCap,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { getHostels, getBookingSessionStatus } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const StudentHostels = () => {
  const { user } = useAuth();
  const [hostels, setHostels] = useState([]);
  const [isSessionOpen, setIsSessionOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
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
        console.error('Failed to fetch hostels or session status:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const filteredHostels = hostels.filter((hostel) => {
    const q = searchTerm.toLowerCase();
    return (
      hostel.name.toLowerCase().includes(q) ||
      hostel.code.toLowerCase().includes(q) ||
      (hostel.location && hostel.location.toLowerCase().includes(q))
    );
  });

  const isFemale = user?.gender === 'female';
  const studentYearLabel = user?.academicYear
    ? `${user.academicYear === 1 ? '1st' : user.academicYear === 2 ? '2nd' : user.academicYear === 3 ? '3rd' : '4th'} Year`
    : user?.year || '1st Year';

  const formatAllowedYears = (years) => {
    if (!years || years.length === 0 || years.length === 4) return 'All Batches (1st - 4th Year)';
    return years.map((y) => `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'}`).join(', ') + ' Year';
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>Eligible Campus Residences</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Hostel Blocks & Halls
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Explore residential halls and bed availability matching your gender and academic year eligibility.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isSessionOpen ? 'success' : 'danger'} dot>
            {isSessionOpen ? 'Booking Session Active' : 'Booking Session Closed'}
          </Badge>
          <Badge variant={isFemale ? 'rose' : 'indigo'}>
            {isFemale ? 'Girls Hostels' : 'Boys Hostels'}
          </Badge>
        </div>
      </div>

      {/* Booking Session Closed Notice Banner */}
      {!isSessionOpen && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-amber-900">Hostel Booking Session is Currently Closed</p>
            <p className="text-amber-800 leading-relaxed">
              The college administration has stopped new room applications at this time. You may browse hostel blocks and room facilities, but new booking submissions are disabled until the session is reopened.
            </p>
          </div>
        </div>
      )}

      {/* Policy & Eligibility Notice Strip */}
      <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-indigo-900">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>
            Displaying hostels configured for{' '}
            <strong className="font-bold capitalize">{user?.gender || 'male'}</strong> students in{' '}
            <strong className="font-bold">{studentYearLabel}</strong>.
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Batch: {studentYearLabel}</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by hostel name, block code, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
          />
        </div>
      </div>

      {/* Hostels Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Loading eligible hostel residences...
          </p>
        </div>
      ) : filteredHostels.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
          <p className="text-base font-bold text-slate-800">No matching hostel blocks found</p>
          <p className="text-xs text-slate-500">
            There are currently no hostels matching your batch ({studentYearLabel}) and gender profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHostels.map((hostel) => {
            const available =
              hostel.availableBeds !== undefined
                ? hostel.availableBeds
                : Math.max(0, (hostel.totalCapacity || 0) - (hostel.occupiedBeds || 0));

            const occupancyPercent =
              hostel.totalCapacity > 0
                ? Math.round(((hostel.occupiedBeds || 0) / hostel.totalCapacity) * 100)
                : 0;

            const isHostelFemale = hostel.gender === 'female' || hostel.type === 'Girls';

            return (
              <Card
                key={hostel._id}
                padding="none"
                className="flex flex-col justify-between overflow-hidden border-slate-200/90 hover:border-indigo-300 hover:shadow-md transition-all group"
              >
                <div className="p-5 sm:p-6 space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-indigo-600 tracking-wider uppercase">
                        {hostel.code}
                      </span>
                      <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {hostel.name}
                      </h2>
                    </div>
                    <Badge variant={isHostelFemale ? 'rose' : 'indigo'}>
                      {isHostelFemale ? 'Girls' : 'Boys'}
                    </Badge>
                  </div>

                  {/* Academic Year Eligibility Badge */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] font-semibold text-indigo-700">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Eligible: {formatAllowedYears(hostel.allowedYears)}</span>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{hostel.location || 'Main Campus, North Zone'}</span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {hostel.description || 'Modern residential facility equipped with all student conveniences.'}
                  </p>

                  {/* Stats Badges Strip */}
                  <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Rooms</p>
                      <p className="text-sm font-bold text-slate-800">{hostel.totalRooms || 0}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Total Beds</p>
                      <p className="text-sm font-bold text-slate-800">{hostel.totalCapacity || 0}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-emerald-600">Vacant</p>
                      <p className="text-sm font-bold text-emerald-600">{available}</p>
                    </div>
                  </div>

                  {/* Occupancy Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                      <span>Occupancy</span>
                      <span className="text-slate-800">{occupancyPercent}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          occupancyPercent >= 90
                            ? 'bg-rose-500'
                            : occupancyPercent >= 60
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, occupancyPercent)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Status: <strong className="text-emerald-600">Active</strong>
                  </span>
                  <Link to={`/student/rooms?hostel=${hostel._id}`}>
                    <Button size="sm" variant="primary" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Explore Rooms
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentHostels;
