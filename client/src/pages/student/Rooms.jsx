import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  DoorOpen,
  Building2,
  Filter,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Bed,
  Layers,
  AlertCircle,
  GraduationCap,
  Users,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { getRooms, getHostels, getBookingSessionStatus } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const StudentRooms = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialHostel = searchParams.get('hostel') || '';

  const [rooms, setRooms] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [isSessionOpen, setIsSessionOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedHostel, setSelectedHostel] = useState(initialHostel);
  const [selectedFloor, setSelectedFloor] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);

  const studentYearLabel = user?.academicYear
    ? `${user.academicYear === 1 ? '1st' : user.academicYear === 2 ? '2nd' : user.academicYear === 3 ? '3rd' : '4th'} Year`
    : user?.year || '1st Year';

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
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
        console.error('Failed to load hostels or session status:', err);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setIsLoading(true);
        const params = {};
        if (selectedHostel) params.hostel = selectedHostel;
        if (selectedFloor !== '') params.floor = selectedFloor;
        if (selectedType) params.roomType = selectedType;
        if (availableOnly) params.availableOnly = 'true';

        const res = await getRooms(params);
        if (res.data?.success) {
          setRooms(res.data.data?.rooms || []);
        }
      } catch (err) {
        console.error('Failed to fetch rooms:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRooms();
  }, [selectedHostel, selectedFloor, selectedType, availableOnly]);

  const handleHostelChange = (e) => {
    const value = e.target.value;
    setSelectedHostel(value);
    if (value) {
      setSearchParams({ hostel: value });
    } else {
      setSearchParams({});
    }
  };

  const handleResetFilters = () => {
    setSelectedHostel('');
    setSelectedFloor('');
    setSelectedType('');
    setAvailableOnly(false);
    setSearchParams({});
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <DoorOpen className="w-3.5 h-3.5" />
            <span>Room Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Available Hostel Rooms
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Showing rooms on floors eligible for your batch (<strong className="text-indigo-600 font-semibold">{studentYearLabel}</strong>).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isSessionOpen ? 'success' : 'danger'} dot>
            {isSessionOpen ? 'Booking Session Active' : 'Booking Session Closed'}
          </Badge>
          <Badge variant="indigo">
            {rooms.length} {rooms.length === 1 ? 'Room' : 'Rooms'} Found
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
              New room booking applications are temporarily disabled by college administration. You can browse room specifications, fees, and inclusions below.
            </p>
          </div>
        </div>
      )}

      {/* Filter Control Strip */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <Filter className="w-4 h-4 text-indigo-600" />
            <span>Filter Criteria</span>
          </div>
          {(selectedHostel || selectedFloor !== '' || selectedType || availableOnly) && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Hostel selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600">Hostel Block</label>
            <select
              value={selectedHostel}
              onChange={handleHostelChange}
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
            >
              <option value="">All Eligible Blocks</option>
              {hostels.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name} ({h.code})
                </option>
              ))}
            </select>
          </div>

          {/* Floor selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600">Floor Level</label>
            <select
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value)}
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
            >
              <option value="">All Eligible Floors</option>
              <option value="1">1st Floor</option>
              <option value="2">2nd Floor</option>
              <option value="3">3rd Floor</option>
              <option value="4">4th Floor</option>
            </select>
          </div>

          {/* Room type selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600">Room Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
            >
              <option value="">All Types</option>
              <option value="Single">Single (1 Bed)</option>
              <option value="Double">Double (2 Beds)</option>
              <option value="Triple">Triple (3 Beds)</option>
              <option value="Four-Bed">Four-Bed (4 Beds)</option>
            </select>
          </div>

          {/* Available only toggle */}
          <div className="space-y-1 flex flex-col justify-end">
            <label className="flex items-center gap-2 h-10 px-3.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
              />
              <span>Vacant Beds Only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Rooms Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Fetching eligible rooms from database...
          </p>
        </div>
      ) : rooms.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
          <p className="text-base font-bold text-slate-800">No rooms match your batch and filter criteria</p>
          <p className="text-xs text-slate-500">
            Rooms shown are restricted to your academic batch ({studentYearLabel}) and configured floor rules.
          </p>
          <div className="pt-2">
            <Button size="sm" variant="secondary" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rooms.map((room) => {
            const availableBeds =
              room.availableBeds !== undefined
                ? room.availableBeds
                : Math.max(0, room.capacity - (room.occupied || 0));

            const isAvailable = room.status === 'Available' && availableBeds > 0 && !room.isYearIncompatible;

            const occYearLabel = room.occupantAcademicYear
              ? `${room.occupantAcademicYear === 1 ? '1st' : room.occupantAcademicYear === 2 ? '2nd' : room.occupantAcademicYear === 3 ? '3rd' : '4th'} Year`
              : null;

            return (
              <Card
                key={room._id}
                padding="none"
                className={`flex flex-col justify-between overflow-hidden border-slate-200 hover:shadow-md transition-all group ${
                  room.isYearIncompatible ? 'opacity-75 bg-slate-50/50' : 'hover:border-indigo-300'
                }`}
              >
                <div className="p-5 space-y-3.5">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          Room {room.roomNumber}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600">
                          Floor {room.floor}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {room.hostel?.name || 'Hostel Block'} ({room.hostel?.code || '—'})
                      </p>
                    </div>

                    {room.isYearIncompatible ? (
                      <Badge variant="warning">
                        {occYearLabel} Batch Only
                      </Badge>
                    ) : (
                      <Badge variant={isAvailable ? 'success' : 'danger'}>
                        {isAvailable ? `${availableBeds} Vacant` : 'Full'}
                      </Badge>
                    )}
                  </div>

                  {/* Bed Breakdown & Capacity */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Room Type</span>
                      <span className="text-slate-900 font-bold">{room.roomType}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Total Capacity</span>
                      <span className="text-slate-900 font-bold">{room.capacity} Beds</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Semester Fee</span>
                      <span className="text-indigo-600 font-bold">
                        ₹{room.pricePerSemester?.toLocaleString() || '25,000'}
                      </span>
                    </div>
                  </div>

                  {/* Same-Year Room Notification if occupied */}
                  {occYearLabel && (
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 bg-indigo-50/50 p-2 rounded-lg border border-indigo-100">
                      <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Current Residents: <strong>{occYearLabel} Batch</strong></span>
                    </div>
                  )}

                  {/* Facilities list */}
                  {room.facilities && room.facilities.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {room.facilities.slice(0, 3).map((f) => (
                        <span
                          key={f}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-medium text-slate-600"
                        >
                          {f}
                        </span>
                      ))}
                      {room.facilities.length > 3 && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-[10px] font-semibold text-indigo-600">
                          +{room.facilities.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Status: <strong className={isAvailable ? 'text-emerald-600' : 'text-slate-600'}>
                      {room.isYearIncompatible ? `Occupied by ${occYearLabel}` : room.status}
                    </strong>
                  </span>
                  <Link to={`/student/rooms/${room._id}`}>
                    <Button size="sm" variant="secondary" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                      View Details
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

export default StudentRooms;
