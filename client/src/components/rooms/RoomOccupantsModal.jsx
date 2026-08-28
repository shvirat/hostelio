import { useState, useEffect } from 'react';
import {
  Users,
  DoorOpen,
  Building2,
  X,
  Phone,
  Mail,
  GraduationCap,
  BadgeCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Spinner from '../ui/Spinner.jsx';
import { getRoomOccupants } from '../../services/api.js';

const RoomOccupantsModal = ({ isOpen = true, roomId, roomNumber, onClose }) => {
  const [occupants, setOccupants] = useState([]);
  const [room, setRoom] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOccupants = async () => {
    if (!roomId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const res = await getRoomOccupants(roomId);
      if (res.data?.success) {
        setOccupants(res.data.data?.occupants || []);
        setRoom(res.data.data?.room || null);
      }
    } catch (err) {
      console.error('Failed to load room occupants:', err);
      setError(err.response?.data?.message || 'Failed to fetch occupants.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && roomId) {
      fetchOccupants();
    } else {
      setOccupants([]);
      setRoom(null);
      setIsLoading(false);
      setError(null);
    }
  }, [isOpen, roomId]);

  // If not open or no room id provided, do not render modal overlay
  if (!isOpen || !roomId) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Room {roomNumber || room?.roomNumber || '—'} Occupants
              </h3>
              <p className="text-[11px] text-slate-500">
                {room?.hostel?.name || 'Hostel Block'} • Floor {room?.floor !== undefined ? room.floor : '—'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Room Capacity Summary Strip */}
        {room && (
          <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs">
            <div>
              <span className="text-[10px] uppercase text-slate-400 font-bold">Capacity</span>
              <p className="font-extrabold text-slate-800 text-sm mt-0.5">{room.capacity} Beds</p>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-400 font-bold">Occupied</span>
              <p className="font-extrabold text-indigo-600 text-sm mt-0.5">
                {room.occupied !== undefined ? room.occupied : occupants.length} Residents
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-400 font-bold">Vacant</span>
              <p className="font-extrabold text-emerald-600 text-sm mt-0.5">
                {Math.max(0, (room.capacity || 0) - ((room.occupied !== undefined ? room.occupied : occupants.length) || 0))} Beds
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchOccupants}
              className="text-xs font-bold text-rose-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Occupants List */}
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2">
            <Spinner size="md" />
            <p className="text-xs text-slate-500 font-medium animate-pulse">
              Checking room resident roster...
            </p>
          </div>
        ) : occupants.length === 0 ? (
          <div className="py-8 text-center space-y-2 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
            <DoorOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-700">No Allocated Residents</p>
            <p className="text-[11px] text-slate-500">
              This room is currently completely vacant and ready for new student allocation.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Current Active Residents ({occupants.length})
            </h4>
            <div className="space-y-2.5">
              {occupants.map((student) => (
                <div
                  key={student._id}
                  className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs mt-0.5">
                      {student.name?.charAt(0) || 'S'}
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-900 text-sm">{student.name}</p>
                      <p className="text-slate-500 text-[11px] flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                        <span>
                          {student.studentId || '—'} • {student.course || 'Student'} ({student.year || `${student.academicYear || 1}st Year`})
                        </span>
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-3 text-[10px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400" />
                          {student.email}
                        </span>
                        {student.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {student.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Badge variant="success" dot>
                    Active
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 text-right border-t border-slate-100">
          <Button type="button" variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RoomOccupantsModal;
