import { useState, useEffect } from 'react';
import {
  DoorOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  Building2,
  CheckCircle2,
  AlertCircle,
  X,
  Filter,
  Users,
  RefreshCw,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import RoomOccupantsModal from '../../components/rooms/RoomOccupantsModal.jsx';
import { getRooms, getHostels, createRoom, updateRoom, deleteRoom } from '../../services/api.js';

const AdminRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [hostelFilter, setHostelFilter] = useState('');
  const [floorFilter, setFloorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Room Occupants Inspection Modal State
  const [selectedRoomForOccupants, setSelectedRoomForOccupants] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    hostel: '',
    roomNumber: '',
    floor: '1',
    roomType: 'Double',
    capacity: '2',
    occupied: '0',
    facilities: 'Wi-Fi, Study Table, Cupboard',
    status: 'Available',
    pricePerSemester: '25000',
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const params = {};
      if (hostelFilter) params.hostel = hostelFilter;
      if (floorFilter) params.floor = floorFilter;
      if (statusFilter) params.status = statusFilter;

      const [roomsRes, hostelsRes] = await Promise.all([
        getRooms(params),
        getHostels(),
      ]);

      if (roomsRes.data?.success) {
        setRooms(roomsRes.data.data?.rooms || []);
      }
      if (hostelsRes.data?.success) {
        setHostels(hostelsRes.data.data?.hostels || []);
      }
    } catch (err) {
      console.error('Failed to fetch rooms/hostels:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [hostelFilter, floorFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingRoom(null);
    setFormData({
      hostel: hostels[0]?._id || '',
      roomNumber: '',
      floor: '1',
      roomType: 'Double',
      capacity: '2',
      occupied: '0',
      facilities: 'High-speed Wi-Fi, Study Table, Cupboard',
      status: 'Available',
      pricePerSemester: '25000',
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setFormData({
      hostel: room.hostel?._id || room.hostel || '',
      roomNumber: room.roomNumber || '',
      floor: String(room.floor || 1),
      roomType: room.roomType || 'Double',
      capacity: String(room.capacity || 2),
      occupied: String(room.occupied || 0),
      facilities: Array.isArray(room.facilities)
        ? room.facilities.join(', ')
        : 'Wi-Fi, Study Table',
      status: room.status || 'Available',
      pricePerSemester: String(room.pricePerSemester || 25000),
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRoom(null);
    setModalError(null);
  };

  const handleRoomTypeChange = (type) => {
    const typeCapMap = { Single: '1', Double: '2', Triple: '3', 'Four-Bed': '4' };
    setFormData((prev) => ({
      ...prev,
      roomType: type,
      capacity: typeCapMap[type] || prev.capacity,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError(null);

    const payload = {
      hostel: formData.hostel,
      roomNumber: formData.roomNumber,
      floor: Number(formData.floor),
      roomType: formData.roomType,
      capacity: Number(formData.capacity),
      occupied: Number(formData.occupied),
      status: formData.status,
      pricePerSemester: Number(formData.pricePerSemester),
      facilities: formData.facilities
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean),
    };

    try {
      if (editingRoom) {
        await updateRoom(editingRoom._id, payload);
      } else {
        await createRoom(payload);
      }
      closeModal();
      await fetchData();
    } catch (err) {
      console.error('Failed to save room:', err);
      setModalError(err.response?.data?.message || err.message || 'Operation failed.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteRoom = async (id, roomNum) => {
    if (window.confirm(`Are you sure you want to delete Room ${roomNum}?`)) {
      try {
        await deleteRoom(id);
        await fetchData();
      } catch (err) {
        console.error('Failed to delete room:', err);
        alert(err.response?.data?.message || 'Failed to delete room.');
      }
    }
  };

  const filteredRooms = rooms.filter((r) => {
    const q = searchTerm.toLowerCase();
    return (
      r.roomNumber.toLowerCase().includes(q) ||
      (r.hostel?.name && r.hostel.name.toLowerCase().includes(q)) ||
      (r.hostel?.code && r.hostel.code.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <DoorOpen className="w-3.5 h-3.5" />
            <span>Room Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Campus Rooms Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Add new rooms, inspect resident allocations, configure floor layouts, and track bed vacancies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
          <Button
            size="md"
            variant="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreateModal}
          >
            Add New Room
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search rooms by number or hostel block..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={hostelFilter}
            onChange={(e) => setHostelFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
          >
            <option value="">All Hostel Blocks</option>
            {hostels.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name} ({h.code})
              </option>
            ))}
          </select>

          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
          >
            <option value="">All Floors</option>
            <option value="1">Floor 1</option>
            <option value="2">Floor 2</option>
            <option value="3">Floor 3</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
          >
            <option value="">All Statuses</option>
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
          <p className="text-xs text-slate-500 font-medium animate-pulse">Loading rooms from database...</p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
          <p className="text-base font-bold text-slate-800">No rooms found</p>
          <p className="text-xs text-slate-500">Click "Add New Room" to provision a room in a hostel block.</p>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Room & Floor</th>
                  <th className="py-3.5 px-4">Hostel Block</th>
                  <th className="py-3.5 px-4">Type & Fee</th>
                  <th className="py-3.5 px-4">Beds / Occupancy</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredRooms.map((room) => {
                  const available =
                    room.availableBeds !== undefined
                      ? room.availableBeds
                      : Math.max(0, room.capacity - (room.occupied || 0));

                  const isAvailable = room.status === 'Available' && available > 0;

                  return (
                    <tr key={room._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                            {room.roomNumber}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">Room {room.roomNumber}</p>
                            <p className="text-[11px] text-slate-500">Floor {room.floor}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-900">{room.hostel?.name || '—'}</p>
                        <p className="text-[11px] text-indigo-600 font-semibold">{room.hostel?.code || '—'}</p>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-900">{room.roomType}</p>
                        <p className="text-[11px] text-slate-500">₹{room.pricePerSemester?.toLocaleString()}/sem</p>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-900">
                          {room.occupied || 0} / {room.capacity} Beds
                        </p>
                        <span className={`text-[11px] font-semibold ${isAvailable ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {available} vacant
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <Badge variant={isAvailable ? 'success' : 'danger'} dot>
                          {room.status}
                        </Badge>
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRoomForOccupants(room)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-semibold border border-slate-200"
                            title="View Residents"
                          >
                            <Users className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Residents</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(room)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                            title="Edit Room"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRoom(room._id, room.roomNumber)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Room"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {editingRoom ? 'Edit Room' : 'Add New Room'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Hostel Block</label>
                <select
                  value={formData.hostel}
                  onChange={(e) => setFormData({ ...formData, hostel: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                  required
                >
                  <option value="">Select Hostel</option>
                  {hostels.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} ({h.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <Input
                  label="Room Number"
                  placeholder="e.g. 101, 204"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  required
                />
                <Input
                  label="Floor Number"
                  type="number"
                  placeholder="1"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Room Type</label>
                  <select
                    value={formData.roomType}
                    onChange={(e) => handleRoomTypeChange(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                  >
                    <option value="Single">Single (1 Bed)</option>
                    <option value="Double">Double (2 Beds)</option>
                    <option value="Triple">Triple (3 Beds)</option>
                    <option value="Four-Bed">Four-Bed (4 Beds)</option>
                  </select>
                </div>

                <Input
                  label="Bed Capacity"
                  type="number"
                  placeholder="2"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <Input
                  label="Occupied Beds"
                  type="number"
                  placeholder="0"
                  value={formData.occupied}
                  onChange={(e) => setFormData({ ...formData, occupied: e.target.value })}
                />

                <Input
                  label="Semester Fee (₹)"
                  type="number"
                  placeholder="25000"
                  value={formData.pricePerSemester}
                  onChange={(e) => setFormData({ ...formData, pricePerSemester: e.target.value })}
                />
              </div>

              <Input
                label="Room Facilities (Comma-separated)"
                placeholder="Wi-Fi, Balcony, Attached Washroom, AC"
                value={formData.facilities}
                onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
              />

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Room Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                >
                  <option value="Available">Available</option>
                  <option value="Full">Full</option>
                  <option value="Maintenance">Under Maintenance</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <Button type="button" variant="secondary" size="md" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" isLoading={modalLoading}>
                  {editingRoom ? 'Save Room Changes' : 'Create Room'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRooms;
