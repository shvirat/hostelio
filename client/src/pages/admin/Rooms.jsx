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
  Zap,
  CheckSquare,
  Square,
  Layers,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import RoomOccupantsModal from '../../components/rooms/RoomOccupantsModal.jsx';
import BulkRoomGeneratorModal from '../../components/rooms/BulkRoomGeneratorModal.jsx';
import {
  getRooms,
  getHostels,
  createRoom,
  updateRoom,
  deleteRoom,
  bulkUpdateRooms,
  bulkDeleteRooms,
} from '../../services/api.js';

const AdminRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [hostelFilter, setHostelFilter] = useState('');
  const [floorFilter, setFloorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Single Room Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Bulk Generator Modal State
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkGeneratorDefaultHostel, setBulkGeneratorDefaultHostel] = useState('');
  const [bulkGeneratorDefaultFloor, setBulkGeneratorDefaultFloor] = useState(1);

  // Multi-Selection State for Bulk Editing
  const [selectedRoomIds, setSelectedRoomIds] = useState([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Room Occupants Inspection Modal State
  const [selectedRoomForOccupants, setSelectedRoomForOccupants] = useState(null);

  // Form State for Single Room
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
      hostel: hostelFilter || hostels[0]?._id || '',
      roomNumber: '',
      floor: floorFilter || '1',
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

  // Selection Handlers
  const handleToggleSelectAll = () => {
    if (selectedRoomIds.length === filteredRooms.length) {
      setSelectedRoomIds([]);
    } else {
      setSelectedRoomIds(filteredRooms.map((r) => r._id));
    }
  };

  const handleToggleRoom = (roomId) => {
    if (selectedRoomIds.includes(roomId)) {
      setSelectedRoomIds(selectedRoomIds.filter((id) => id !== roomId));
    } else {
      setSelectedRoomIds([...selectedRoomIds, roomId]);
    }
  };

  // Bulk Actions
  const handleBulkStatusChange = async (newStatus) => {
    if (selectedRoomIds.length === 0) return;
    try {
      setBulkActionLoading(true);
      await bulkUpdateRooms({ roomIds: selectedRoomIds, status: newStatus });
      setSelectedRoomIds([]);
      await fetchData();
    } catch (err) {
      console.error('Bulk status update failed:', err);
      alert(err.response?.data?.message || 'Failed to update rooms');
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRoomIds.length === 0) return;
    if (
      !window.confirm(
        `Are you sure you want to delete ${selectedRoomIds.length} selected rooms? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setBulkActionLoading(true);
      await bulkDeleteRooms({ roomIds: selectedRoomIds });
      setSelectedRoomIds([]);
      await fetchData();
    } catch (err) {
      console.error('Bulk deletion failed:', err);
      alert(err.response?.data?.message || 'Failed to delete selected rooms.');
    } finally {
      setBulkActionLoading(false);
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
            Quickly generate entire floors, configure capacities, manage bed allocations, and track vacancies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200 cursor-pointer shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
          <Button
            size="md"
            variant="secondary"
            icon={<Zap className="w-4 h-4 text-amber-500" />}
            onClick={() => {
              setBulkGeneratorDefaultHostel(hostelFilter || hostels[0]?._id || '');
              setBulkGeneratorDefaultFloor(floorFilter ? Number(floorFilter) : 1);
              setIsBulkModalOpen(true);
            }}
          >
            Bulk Generate Rooms
          </Button>
          <Button
            size="md"
            variant="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreateModal}
          >
            Add Custom Room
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
            <option value="4">Floor 4</option>
            <option value="5">Floor 5</option>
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
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Floating Bulk Actions Toolbar when rooms are selected */}
      {selectedRoomIds.length > 0 && (
        <div className="p-3.5 bg-slate-900 text-white rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-[11px]">
              {selectedRoomIds.length}
            </span>
            <span className="font-semibold">Rooms Selected</span>
          </div>

          <div className="flex items-center gap-2">
            <select
              onChange={(e) => {
                if (e.target.value) handleBulkStatusChange(e.target.value);
              }}
              defaultValue=""
              disabled={bulkActionLoading}
              className="h-9 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs font-medium text-white focus:outline-hidden"
            >
              <option value="" disabled>
                Change Status to...
              </option>
              <option value="Available">Set as Available</option>
              <option value="Maintenance">Set as Maintenance</option>
              <option value="Inactive">Set as Inactive</option>
            </select>

            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={bulkActionLoading}
              className="h-9 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRoomIds([])}
              className="h-9 px-2.5 text-slate-400 hover:text-white rounded-xl text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Rooms Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">Loading rooms...</p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-3">
          <DoorOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-base font-bold text-slate-800">No rooms match your filter criteria</p>
          <p className="text-xs text-slate-500">
            Use the bulk generator to create 10, 20, or 30 rooms in a single click.
          </p>
          <Button
            size="md"
            variant="primary"
            icon={<Zap className="w-4 h-4" />}
            onClick={() => setIsBulkModalOpen(true)}
          >
            Bulk Generate Floor Rooms
          </Button>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 w-10">
                    <button
                      type="button"
                      onClick={handleToggleSelectAll}
                      className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                      title="Select all"
                    >
                      {selectedRoomIds.length === filteredRooms.length && filteredRooms.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Room & Floor</th>
                  <th className="py-3.5 px-4">Hostel Block</th>
                  <th className="py-3.5 px-4">Type & Capacity</th>
                  <th className="py-3.5 px-4">Occupancy / Vacancies</th>
                  <th className="py-3.5 px-4">Fee / Semester</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredRooms.map((room) => {
                  const availableBeds = Math.max(0, room.capacity - (room.occupied || 0));
                  const isSelected = selectedRoomIds.includes(room._id);

                  return (
                    <tr
                      key={room._id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isSelected ? 'bg-indigo-50/40' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleRoom(room._id)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                        />
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 font-extrabold flex items-center justify-center text-xs">
                            {room.roomNumber}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">Room {room.roomNumber}</p>
                            <p className="text-[10px] text-slate-400 font-semibold">Floor {room.floor}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{room.hostel?.name || '—'}</p>
                        <p className="text-[11px] text-indigo-600 font-semibold">{room.hostel?.code || '—'}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{room.roomType}</p>
                        <p className="text-[11px] text-slate-500">{room.capacity} Beds Total</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{room.occupied || 0} Occupied</span>
                            <span className="text-[11px] text-emerald-600 font-semibold">
                              ({availableBeds} Vacant)
                            </span>
                          </div>
                          {room.occupied > 0 && (
                            <button
                              type="button"
                              onClick={() => setSelectedRoomForOccupants(room)}
                              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Users className="w-3 h-3" />
                              <span>View Occupants</span>
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-indigo-600">
                          ₹{room.pricePerSemester?.toLocaleString() || '25,000'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            room.status === 'Available'
                              ? 'success'
                              : room.status === 'Full'
                              ? 'danger'
                              : room.status === 'Maintenance'
                              ? 'warning'
                              : 'default'
                          }
                          dot
                        >
                          {room.status}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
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

      {/* Bulk Room Generator Modal */}
      <BulkRoomGeneratorModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        hostels={hostels}
        defaultHostelId={bulkGeneratorDefaultHostel}
        defaultFloor={bulkGeneratorDefaultFloor}
        onSuccess={async () => {
          await fetchData();
        }}
      />

      {/* Single Room Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {editingRoom ? 'Edit Room' : 'Add Custom Room'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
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
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  required
                >
                  <option value="">Select Hostel Block</option>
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
                  placeholder="e.g. 101"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  required
                />

                <Input
                  label="Floor Number"
                  type="number"
                  placeholder="e.g. 1"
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
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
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
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <Input
                  label="Semester Fee (₹)"
                  type="number"
                  value={formData.pricePerSemester}
                  onChange={(e) => setFormData({ ...formData, pricePerSemester: e.target.value })}
                  required
                />

                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  >
                    <option value="Available">Available</option>
                    <option value="Full">Full</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <Input
                label="Facilities (Comma-separated)"
                placeholder="Wi-Fi, Study Table, Balcony"
                value={formData.facilities}
                onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
              />

              <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
                <Button type="button" variant="secondary" size="md" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" isLoading={modalLoading}>
                  {editingRoom ? 'Save Changes' : 'Create Room'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Room Occupants Inspection Modal */}
      <RoomOccupantsModal
        isOpen={!!selectedRoomForOccupants}
        onClose={() => setSelectedRoomForOccupants(null)}
        roomId={selectedRoomForOccupants?._id}
      />
    </div>
  );
};

export default AdminRooms;
