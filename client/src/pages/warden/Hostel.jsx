import { useState, useEffect } from 'react';
import {
  Building2,
  MapPin,
  CheckCircle2,
  Sparkles,
  BedDouble,
  DoorOpen,
  Users,
  Shield,
  RefreshCw,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { getWardenHostel } from '../../services/api.js';

const WardenHostel = () => {
  const [hostel, setHostel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHostel = async () => {
    try {
      setIsLoading(true);
      const res = await getWardenHostel();
      if (res.data?.success) {
        setHostel(res.data.data?.hostel || null);
      }
    } catch (err) {
      console.error('Failed to load assigned hostel:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHostel();
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-500 font-medium animate-pulse">
          Loading assigned residence details from MongoDB...
        </p>
      </div>
    );
  }

  if (!hostel) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center">
        <div className="p-8 bg-white border border-slate-200 rounded-3xl space-y-2">
          <p className="text-base font-bold text-slate-900">No Assigned Hostel</p>
          <p className="text-xs text-slate-500">
            Please ask the administrator to assign a hostel residence to your account.
          </p>
        </div>
      </div>
    );
  }

  const totalCap = hostel.totalCapacity || 0;
  const occupied = hostel.occupiedBeds || 0;
  const availableBeds = Math.max(0, totalCap - occupied);
  const occupancyPercent = totalCap > 0 ? Math.round((occupied / totalCap) * 100) : 0;

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>Residence Overview</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {hostel.name}
          </h1>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{hostel.location || 'Main Campus'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={hostel.type === 'Boys' ? 'indigo' : hostel.type === 'Girls' ? 'rose' : 'warning'}>
            {hostel.type} Wing
          </Badge>
          <Badge variant={hostel.status === 'Active' ? 'success' : 'danger'} dot>
            {hostel.status}
          </Badge>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Rooms</p>
          <p className="text-3xl font-extrabold text-slate-900">{hostel.totalRooms || 0}</p>
          <p className="text-[11px] text-slate-500 font-medium">Configured across all floors</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bed Capacity</p>
          <p className="text-3xl font-extrabold text-slate-900">{totalCap}</p>
          <p className="text-[11px] text-slate-500 font-medium">{occupied} Allocated Residents</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Available Beds</p>
          <p className="text-3xl font-extrabold text-emerald-600">{availableBeds}</p>
          <p className="text-[11px] text-emerald-600 font-medium">Ready for immediate allocation</p>
        </div>
      </div>

      {/* Occupancy Progress Strip */}
      <Card padding="lg" className="space-y-3">
        <div className="flex justify-between items-center text-xs font-bold text-slate-700">
          <span>Current Bed Occupancy Rate</span>
          <span>{occupancyPercent}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              occupancyPercent >= 90
                ? 'bg-rose-500'
                : occupancyPercent >= 60
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${occupancyPercent}%` }}
          />
        </div>
      </Card>

      {/* Description & Amenities */}
      <Card padding="lg" className="space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-1">About the Residence</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            {hostel.description ||
              'Premier hostel accommodation facility equipped with round-the-clock maintenance, dedicated study areas, and dining services.'}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Hostel Facilities & Amenities
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {hostel.amenities?.map((amenity) => (
              <div
                key={amenity}
                className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{amenity}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default WardenHostel;
