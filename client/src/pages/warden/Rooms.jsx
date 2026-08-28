import { useState, useEffect } from 'react';
import {
  DoorOpen,
  Search,
  CheckCircle2,
  AlertCircle,
  Wrench,
  Sparkles,
  BedDouble,
  Layers,
  Filter,
  Users,
  RefreshCw,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import RoomOccupantsModal from '../../components/rooms/RoomOccupantsModal.jsx';
import { getWardenRooms, updateWardenRoomStatus } from '../../services/api.js';

const WardenRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [floorFilter, setFloorFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState(null);

  // Room Occupants Inspection Modal State
  const [selectedRoomForOccupants, setSelectedRoomForOccupants] = useState(null);

  const fetchRooms = async () => {
    try {
      setIsLoading(true);
      const params = {};
      if (floorFilter) params.floor = floorFilter;
      if (typeFilter) params.roomType = typeFilter;
      if (statusFilter !== 'All') params.status = statusFilter;

      const res = await getWardenRooms(params);
      if (res.data?.success) {
        setRooms(res.data.data?.rooms || []);
      }
    } catch (err) {
      console.error('Failed to load warden rooms:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [floorFilter, typeFilter, statusFilter]);

  const handleStatusToggle = async (roomId, currentStatus) => {
    const nextStatus = currentStatus === 'Maintenance' ? 'Available' : 'Maintenance';
    try {
      setActionLoading(roomId);
      await updateWardenRoomStatus(roomId, { status: nextStatus });
      await fetchRooms();
    } catch (err) {
      console.error('Failed to update room status:', err);
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredRooms = rooms.filter((r) => {
    const q = searchTerm.toLowerCase();
    const roomNum = r.roomNumber?.toLowerCase() || '';
    const roomType = r.roomType?.toLowerCase() || '';
    return roomNum.includes(q) || roomType.includes(q);
  });

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <DoorOpen className="w-3.5 h-3.5" />
            <span>Room Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Hostel Rooms & Bed Vacancies
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor real-time occupancy across floors, inspect resident rosters, and toggle maintenance flags.
          </p>
        </div>

        <button
          onClick={fetchRooms}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search room number or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-hidden"
          >
            <option value="">All Floors</option>
            <option value="1">Floor 1</option>
            <option value="2">Floor 2</option>
            <option value="3">Floor 3</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-hidden"
          >
            <option value="">All Room Types</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Triple">Triple</option>
            <option value="Four-Bed">Four-Bed</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-hidden"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Full">Full</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Rooms Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Loading hostel rooms from MongoDB...
          </p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-1">
          <p className="text-base font-bold text-slate-800">No rooms found</p>
          <p className="text-xs text-slate-500">
            No rooms match your filter criteria in this hostel block.
          </p>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Room & Floor</th>
                  <th className="py-3.5 px-4">Room Type</th>
                  <th className="py-3.5 px-4">Bed Occupancy</th>
                  <th className="py-3.5 px-4">Semester Fee</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredRooms.map((r) => {
                  const availableBeds = Math.max(0, r.capacity - (r.occupied || 0));
                  return (
                    <tr key={r._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            Room {r.roomNumber}
                          </span>
                          <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            Floor {r.floor}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800">{r.roomType}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {r.occupied || 0} / {r.capacity} Beds
                          </span>
                          <Badge variant={availableBeds > 0 ? 'success' : 'danger'}>
                            {availableBeds} Vacant
                          </Badge>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-emerald-700">
                          ₹{r.pricePerSemester?.toLocaleString() || '25,000'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            r.status === 'Available'
                              ? 'success'
                              : r.status === 'Maintenance'
                              ? 'warning'
                              : 'danger'
                          }
                          dot
                        >
                          {r.status}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRoomForOccupants(r)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-semibold border border-slate-200"
                            title="View Residents"
                          >
                            <Users className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Residents</span>
                          </button>
                          <Button
                            size="xs"
                            variant={r.status === 'Maintenance' ? 'primary' : 'secondary'}
                            isLoading={actionLoading === r._id}
                            icon={<Wrench className="w-3 h-3" />}
                            onClick={() => handleStatusToggle(r._id, r.status)}
                          >
                            {r.status === 'Maintenance' ? 'Set Available' : 'Maintenance'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Room Occupants Modal */}
      {selectedRoomForOccupants && (
        <RoomOccupantsModal
          roomId={selectedRoomForOccupants._id}
          roomNumber={selectedRoomForOccupants.roomNumber}
          onClose={() => setSelectedRoomForOccupants(null)}
        />
      )}
    </div>
  );
};

export default WardenRooms;
