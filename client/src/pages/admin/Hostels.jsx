import { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Search,
  Edit2,
  Trash2,
  MapPin,
  CheckCircle2,
  AlertCircle,
  X,
  UserCheck,
  RefreshCw,
  Layers,
  GraduationCap,
  Zap,
  DoorOpen,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import ManageFloorsModal from '../../components/hostels/ManageFloorsModal.jsx';
import BulkRoomGeneratorModal from '../../components/rooms/BulkRoomGeneratorModal.jsx';
import {
  getHostels,
  createHostel,
  updateHostel,
  deleteHostel,
  getAdminWardens,
  getRooms,
} from '../../services/api.js';

const ACADEMIC_YEARS = [
  { value: 1, label: '1st Year' },
  { value: 2, label: '2nd Year' },
  { value: 3, label: '3rd Year' },
  { value: 4, label: '4th Year' },
];

const AdminHostels = () => {
  const [hostels, setHostels] = useState([]);
  const [wardens, setWardens] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHostel, setEditingHostel] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Manage Floors Modal State
  const [selectedHostelForFloors, setSelectedHostelForFloors] = useState(null);

  // Bulk Generator Modal State
  const [isBulkGeneratorOpen, setIsBulkGeneratorOpen] = useState(false);
  const [bulkGenDefaultHostel, setBulkGenDefaultHostel] = useState('');
  const [bulkGenDefaultFloor, setBulkGenDefaultFloor] = useState(1);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    gender: 'male',
    allowedYears: [1, 2, 3, 4],
    floorRules: [],
    location: 'Main Campus',
    description: '',
    status: 'Active',
    amenities: 'High-speed Wi-Fi, 24/7 Power Backup, Study Hall, CCTV Security',
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [hostelsRes, wardensRes, roomsRes] = await Promise.all([
        getHostels(),
        getAdminWardens(),
        getRooms(),
      ]);

      if (hostelsRes.data?.success) {
        setHostels(hostelsRes.data.data?.hostels || []);
      }
      if (wardensRes.data?.success) {
        setWardens(wardensRes.data.data?.wardens || []);
      }
      if (roomsRes.data?.success) {
        setRooms(roomsRes.data.data?.rooms || []);
      }
    } catch (err) {
      console.error('Failed to load hostels/wardens/rooms:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingHostel(null);
    setFormData({
      name: '',
      code: '',
      gender: 'male',
      allowedYears: [1, 2, 3, 4],
      floorRules: [],
      location: 'Main Campus',
      description: '',
      status: 'Active',
      amenities: 'High-speed Wi-Fi, 24/7 Power Backup, Study Hall, CCTV Security',
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (hostel) => {
    setEditingHostel(hostel);
    setFormData({
      name: hostel.name || '',
      code: hostel.code || '',
      gender: hostel.gender || (hostel.type === 'Girls' ? 'female' : 'male'),
      allowedYears: hostel.allowedYears && hostel.allowedYears.length > 0 ? hostel.allowedYears : [1, 2, 3, 4],
      floorRules: Array.isArray(hostel.floorRules) ? hostel.floorRules : [],
      location: hostel.location || 'Main Campus',
      description: hostel.description || '',
      status: hostel.status || 'Active',
      amenities: Array.isArray(hostel.amenities)
        ? hostel.amenities.join(', ')
        : 'High-speed Wi-Fi, 24/7 Power Backup',
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingHostel(null);
    setModalError(null);
  };

  const toggleAllowedYear = (year) => {
    const current = formData.allowedYears || [];
    let updated;
    if (current.includes(year)) {
      if (current.length === 1) {
        setModalError('At least one academic year must be allowed for the hostel.');
        return;
      }
      updated = current.filter((y) => y !== year);
    } else {
      updated = [...current, year].sort((a, b) => a - b);
    }
    setFormData({
      ...formData,
      allowedYears: updated,
      floorRules: (formData.floorRules || []).map((r) => ({
        ...r,
        allowedYears: r.allowedYears.filter((y) => updated.includes(y)),
      })),
    });
  };

  const updateFloorRule = (floorNum, customYears) => {
    const existing = formData.floorRules || [];
    const index = existing.findIndex((r) => r.floor === floorNum);

    let updated;
    if (!customYears || customYears.length === 0) {
      updated = existing.filter((r) => r.floor !== floorNum);
    } else if (index >= 0) {
      updated = existing.map((r) => (r.floor === floorNum ? { floor: floorNum, allowedYears: customYears } : r));
    } else {
      updated = [...existing, { floor: floorNum, allowedYears: customYears }];
    }

    setFormData({ ...formData, floorRules: updated });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError(null);

    const payload = {
      name: formData.name,
      code: formData.code,
      gender: formData.gender,
      allowedYears: formData.allowedYears,
      floorRules: formData.floorRules,
      type: formData.gender === 'female' ? 'Girls' : 'Boys',
      location: formData.location,
      description: formData.description,
      status: formData.status,
      amenities: formData.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
    };

    try {
      if (editingHostel) {
        await updateHostel(editingHostel._id, payload);
      } else {
        await createHostel(payload);
      }
      closeModal();
      await fetchData();
    } catch (err) {
      console.error('Failed to save hostel:', err);
      setModalError(err.response?.data?.message || err.message || 'Operation failed.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteHostel = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}" and all its rooms?`)) {
      try {
        await deleteHostel(id);
        await fetchData();
      } catch (err) {
        console.error('Failed to delete hostel:', err);
        alert(err.response?.data?.message || 'Failed to delete hostel.');
      }
    }
  };

  const handleOpenBulkGeneratorFromFloors = (hostelId, floorNum) => {
    setBulkGenDefaultHostel(hostelId);
    setBulkGenDefaultFloor(floorNum || 1);
    setIsBulkGeneratorOpen(true);
  };

  const filteredHostels = hostels.filter((h) => {
    return (
      h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (h.location && h.location.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  const formatYearsLabel = (years) => {
    if (!years || years.length === 0 || years.length === 4) return 'All Batches (1st - 4th)';
    return years.map((y) => `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'}`).join(' • ') + ' Year';
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>Hostel Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Hostel Blocks Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure residential blocks, manage floor layouts, and generate rooms in bulk.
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
              setBulkGenDefaultHostel(hostels[0]?._id || '');
              setBulkGenDefaultFloor(1);
              setIsBulkGeneratorOpen(true);
            }}
          >
            Bulk Floor Generator
          </Button>
          <Button size="md" variant="primary" icon={<Plus className="w-4 h-4" />} onClick={openCreateModal}>
            Add New Hostel
          </Button>
        </div>
      </div>

      {/* Search Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search hostels by name, code, or campus zone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
          />
        </div>
      </div>

      {/* Hostels Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">Loading hostels...</p>
        </div>
      ) : filteredHostels.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
          <p className="text-base font-bold text-slate-800">No hostels match the search criteria</p>
          <p className="text-xs text-slate-500">Click "Add New Hostel" to register a residential block.</p>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Hostel Name & Code</th>
                  <th className="py-3.5 px-4">Gender Policy</th>
                  <th className="py-3.5 px-4">Eligible Academic Years</th>
                  <th className="py-3.5 px-4">Floors & Capacity</th>
                  <th className="py-3.5 px-4">Assigned Warden</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredHostels.map((hostel) => {
                  const isFemale = hostel.gender === 'female' || hostel.type === 'Girls';
                  const assignedWarden = wardens.find(
                    (w) => w.assignedHostel?._id === hostel._id || w.assignedHostel === hostel._id
                  );

                  return (
                    <tr key={hostel._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center shrink-0 ${
                              isFemale ? 'bg-rose-50 text-rose-700' : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {hostel.code?.slice(0, 3) || 'H'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{hostel.name}</p>
                            <p className="text-[11px] text-indigo-600 font-semibold">{hostel.code}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <Badge variant={isFemale ? 'rose' : 'indigo'}>
                          {isFemale ? 'Female (Girls)' : 'Male (Boys)'}
                        </Badge>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span className="font-semibold text-slate-800">
                            {formatYearsLabel(hostel.allowedYears)}
                          </span>
                        </div>
                        {hostel.floorRules?.length > 0 && (
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {hostel.floorRules.length} floor-specific rule(s)
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <p className="font-bold text-slate-900">
                            {hostel.totalRooms || 0} Rooms • {hostel.totalCapacity || 0} Beds
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedHostelForFloors(hostel)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                          >
                            <Layers className="w-3 h-3" />
                            <span>Manage Floors & Layout</span>
                          </button>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        {assignedWarden ? (
                          <div className="flex items-center gap-1.5 text-xs text-slate-800">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="font-semibold">{assignedWarden.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Unassigned</span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <Badge variant={hostel.status === 'Active' ? 'success' : 'default'} dot>
                          {hostel.status || 'Active'}
                        </Badge>
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedHostelForFloors(hostel)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                            title="Manage Floors"
                          >
                            <Layers className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(hostel)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                            title="Edit Hostel"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHostel(hostel._id, hostel.name)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Hostel"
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

      {/* Manage Floors Modal */}
      <ManageFloorsModal
        isOpen={!!selectedHostelForFloors}
        onClose={() => setSelectedHostelForFloors(null)}
        hostel={selectedHostelForFloors}
        rooms={rooms}
        onOpenBulkGenerator={handleOpenBulkGeneratorFromFloors}
      />

      {/* Bulk Room Generator Modal */}
      <BulkRoomGeneratorModal
        isOpen={isBulkGeneratorOpen}
        onClose={() => setIsBulkGeneratorOpen(false)}
        hostels={hostels}
        defaultHostelId={bulkGenDefaultHostel}
        defaultFloor={bulkGenDefaultFloor}
        onSuccess={async () => {
          await fetchData();
        }}
      />

      {/* Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {editingHostel ? 'Edit Hostel & Eligibility' : 'Add New Hostel Block'}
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
              <Input
                label="Hostel Name"
                placeholder="e.g. Aryabhata Hall of Residence"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <div className="grid grid-cols-2 gap-3.5">
                <Input
                  label="Hostel Code"
                  placeholder="e.g. ARY-H1"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  disabled={!!editingHostel}
                />

                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Resident Gender Policy</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                  >
                    <option value="male">Male (Boys Hostel)</option>
                    <option value="female">Female (Girls Hostel)</option>
                  </select>
                </div>
              </div>

              {/* HOSTEL ELIGIBLE ACADEMIC YEARS CHECKBOXES */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-indigo-600" />
                    <span>Eligible Student Academic Years</span>
                  </label>
                  <span className="text-[11px] text-indigo-700 font-semibold">
                    {formData.allowedYears?.length} of 4 Years Selected
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Select which academic batches are permitted to apply for rooms in this hostel block.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {ACADEMIC_YEARS.map((y) => {
                    const isChecked = formData.allowedYears?.includes(y.value);
                    return (
                      <label
                        key={y.value}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleAllowedYear(y.value)}
                          className="sr-only"
                        />
                        <span className="font-bold text-xs">{y.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* OPTIONAL FLOOR-SPECIFIC ELIGIBILITY RULES */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Optional Floor-Specific Rules</span>
                  </h4>
                  <span className="text-[10px] text-slate-400">Defaults to Hostel Eligibility</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Floors inherit hostel eligibility by default. Optionally restrict specific floors to single batches.
                </p>

                <div className="space-y-2">
                  {[1, 2, 3, 4].map((fl) => {
                    const rule = formData.floorRules?.find((r) => r.floor === fl);
                    const isCustom = !!(rule && rule.allowedYears && rule.allowedYears.length > 0);

                    return (
                      <div
                        key={fl}
                        className="p-2.5 bg-white rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                            {fl}
                          </span>
                          <span className="font-bold text-slate-800">Floor {fl}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={isCustom ? 'custom' : 'inherit'}
                            onChange={(e) => {
                              if (e.target.value === 'inherit') {
                                updateFloorRule(fl, null);
                              } else {
                                updateFloorRule(fl, [formData.allowedYears?.[0] || 1]);
                              }
                            }}
                            className="h-8 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700"
                          >
                            <option value="inherit">Same as Hostel</option>
                            <option value="custom">Custom Year Restriction</option>
                          </select>

                          {isCustom && (
                            <div className="flex items-center gap-1">
                              {formData.allowedYears?.map((y) => {
                                const selected = rule?.allowedYears?.includes(y);
                                return (
                                  <button
                                    type="button"
                                    key={y}
                                    onClick={() => {
                                      const cur = rule?.allowedYears || [];
                                      const next = cur.includes(y) ? cur.filter((x) => x !== y) : [...cur, y];
                                      updateFloorRule(fl, next.length > 0 ? next : [y]);
                                    }}
                                    className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                                      selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {y}Y
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Input
                label="Campus Location"
                placeholder="e.g. North Campus, Gate 2"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />

              <Input
                label="Description"
                placeholder="Brief summary of amenities, reading rooms, etc."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />

              <Input
                label="Amenities (Comma-separated)"
                placeholder="Wi-Fi, Gym, Study Hall, Power Backup"
                value={formData.amenities}
                onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
              />

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Under Maintenance</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
                <Button type="button" variant="secondary" size="md" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" isLoading={modalLoading}>
                  {editingHostel ? 'Save Changes' : 'Create Hostel'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHostels;
