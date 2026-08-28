import { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Building2,
  Layers,
  DoorOpen,
  Users,
  GraduationCap,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  X,
  Plus,
  ArrowRight,
  Info,
} from 'lucide-react';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import Badge from '../ui/Badge.jsx';
import { bulkGenerateRooms } from '../../services/api.js';

const ACADEMIC_YEARS = [
  { value: 1, label: '1st Year' },
  { value: 2, label: '2nd Year' },
  { value: 3, label: '3rd Year' },
  { value: 4, label: '4th Year' },
];

const BulkRoomGeneratorModal = ({
  isOpen,
  onClose,
  hostels = [],
  defaultHostelId = '',
  defaultFloor = 1,
  onSuccess,
}) => {
  const [selectedHostelId, setSelectedHostelId] = useState(defaultHostelId || hostels[0]?._id || '');
  const [floor, setFloor] = useState(defaultFloor || 1);
  const [eligibilityMode, setEligibilityMode] = useState('inherit'); // 'inherit' | 'custom'
  const [customYears, setCustomYears] = useState([1]);

  // Room generation parameters
  const [startRoomNumber, setStartRoomNumber] = useState(defaultFloor ? defaultFloor * 100 + 1 : 101);
  const [count, setCount] = useState(20);
  const [capacity, setCapacity] = useState(4);
  const [pricePerSemester, setPricePerSemester] = useState(25000);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successResult, setSuccessResult] = useState(null);

  // Synchronize initial state when modal opens or when hostels load
  useEffect(() => {
    if (isOpen) {
      const validHostelId = defaultHostelId || (hostels.length > 0 ? hostels[0]._id : '');
      setSelectedHostelId(validHostelId);
      const fl = defaultFloor || 1;
      setFloor(fl);
      setStartRoomNumber(fl * 100 + 1);
      setErrorMessage(null);
      setSuccessResult(null);
      setEligibilityMode('inherit');
    }
  }, [isOpen, defaultHostelId, defaultFloor, hostels]);

  const activeHostel = useMemo(() => {
    return hostels.find((h) => h._id === selectedHostelId) || hostels[0] || null;
  }, [hostels, selectedHostelId]);

  const allowedHostelYears = useMemo(() => {
    return activeHostel?.allowedYears && activeHostel.allowedYears.length > 0
      ? activeHostel.allowedYears
      : [1, 2, 3, 4];
  }, [activeHostel]);

  // When floor changes, auto-suggest standard starting room number (e.g. Floor 2 -> 201)
  const handleFloorChange = (newFloor) => {
    const num = Math.max(0, Number(newFloor));
    setFloor(num);
    if (num > 0) {
      setStartRoomNumber(num * 100 + 1);
    }
  };

  const toggleCustomYear = (year) => {
    if (customYears.includes(year)) {
      if (customYears.length === 1) {
        return; // keep at least 1
      }
      setCustomYears(customYears.filter((y) => y !== year));
    } else {
      setCustomYears([...customYears, year].sort((a, b) => a - b));
    }
  };

  // Preview generated sequence
  const previewSequence = useMemo(() => {
    const start = Number(startRoomNumber) || 101;
    const cnt = Math.min(150, Math.max(1, Number(count) || 1));
    const items = [];
    for (let i = 0; i < cnt; i++) {
      items.push(String(start + i));
    }
    return items;
  }, [startRoomNumber, count]);

  const totalBeds = useMemo(() => {
    return previewSequence.length * Number(capacity);
  }, [previewSequence, capacity]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Fallback to activeHostel._id if state was empty
    const targetHostelId = selectedHostelId || activeHostel?._id || hostels[0]?._id;

    if (!targetHostelId) {
      setErrorMessage('Please select a hostel block.');
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);

    const typeMap = { 1: 'Single', 2: 'Double', 3: 'Triple', 4: 'Four-Bed' };
    const roomType = typeMap[Number(capacity)] || `${capacity}-Bed`;

    const payload = {
      hostelId: targetHostelId,
      floor: Number(floor),
      startRoomNumber: Number(startRoomNumber),
      count: Number(count),
      capacity: Number(capacity),
      roomType,
      pricePerSemester: Number(pricePerSemester),
      facilities: ['High-speed Wi-Fi', 'Study Desk & Chair', 'Wardrobe', 'Ceiling Fan'],
      floorAllowedYears: eligibilityMode === 'custom' ? customYears : null,
    };

    try {
      const res = await bulkGenerateRooms(payload);
      if (res.data?.success) {
        setSuccessResult(res.data.data);
        if (onSuccess) {
          await onSuccess(res.data.data);
        }
      }
    } catch (err) {
      console.error('Bulk room generation failed:', err);
      setErrorMessage(
        err.response?.data?.message || err.message || 'Failed to generate rooms. Please check starting numbers.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Bulk Floor & Room Generator
              </h2>
              <p className="text-xs text-slate-500">
                Generate an entire floor layout and dozens of rooms in one click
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

        {/* Success Confirmation View */}
        {successResult ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900">
                {successResult.count} Rooms Created Successfully!
              </h3>
              <p className="text-xs text-slate-500">
                Generated {successResult.startRoom} to {successResult.endRoom} on Floor {successResult.floor} in{' '}
                <strong className="text-slate-800">{successResult.hostelName}</strong>.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 max-w-sm mx-auto grid grid-cols-2 gap-3 text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Rooms</span>
                <p className="text-lg font-extrabold text-slate-900">{successResult.count}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">New Beds Added</span>
                <p className="text-lg font-extrabold text-emerald-600">+{successResult.totalBeds}</p>
              </div>
            </div>

            <div className="pt-2 flex justify-center gap-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setSuccessResult(null);
                  handleFloorChange(Number(floor) + 1);
                }}
              >
                + Generate Another Floor
              </Button>
              <Button variant="primary" size="md" onClick={onClose}>
                Done & View Rooms
              </Button>
            </div>
          </div>
        ) : (
          /* Generator Form */
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {errorMessage && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Generation Conflict</p>
                  <p className="text-[11px] text-rose-600 mt-0.5">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* STEP 1: HOSTEL & FLOOR SPECIFICATION */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span>1. Target Hostel Block & Floor</span>
                </span>
                {activeHostel && (
                  <Badge variant={activeHostel.gender === 'female' ? 'rose' : 'indigo'}>
                    {activeHostel.gender === 'female' ? 'Girls Block' : 'Boys Block'}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Hostel Block</label>
                  <select
                    value={selectedHostelId || activeHostel?._id || ''}
                    onChange={(e) => setSelectedHostelId(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:border-indigo-600 outline-hidden"
                    required
                  >
                    {hostels.map((h) => (
                      <option key={h._id} value={h._id}>
                        {h.name} ({h.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Floor Level</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((fl) => (
                      <button
                        type="button"
                        key={fl}
                        onClick={() => handleFloorChange(fl)}
                        className={`flex-1 h-10 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                          Number(floor) === fl
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        F{fl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* FLOOR ELIGIBILITY TOGGLE */}
              <div className="pt-2 border-t border-slate-200/60 space-y-2">
                <label className="block font-semibold text-slate-700 flex items-center justify-between">
                  <span>Floor Academic Year Eligibility</span>
                  <span className="text-[10px] text-slate-400">Inherits Hostel Rules by Default</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label
                    className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                      eligibilityMode === 'inherit'
                        ? 'bg-white border-indigo-600 ring-1 ring-indigo-600 text-slate-900 font-bold'
                        : 'bg-white/60 border-slate-200 text-slate-600 hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="eligibility"
                      value="inherit"
                      checked={eligibilityMode === 'inherit'}
                      onChange={() => setEligibilityMode('inherit')}
                      className="text-indigo-600"
                    />
                    <div>
                      <p className="text-xs">Same as Hostel</p>
                      <p className="text-[10px] text-slate-400 font-normal">
                        Allows {allowedHostelYears.map((y) => `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'}Y`).join(', ')}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                      eligibilityMode === 'custom'
                        ? 'bg-white border-indigo-600 ring-1 ring-indigo-600 text-slate-900 font-bold'
                        : 'bg-white/60 border-slate-200 text-slate-600 hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="eligibility"
                      value="custom"
                      checked={eligibilityMode === 'custom'}
                      onChange={() => setEligibilityMode('custom')}
                      className="text-indigo-600"
                    />
                    <div>
                      <p className="text-xs">Custom Restriction</p>
                      <p className="text-[10px] text-slate-400 font-normal">Restrict floor to specific batches</p>
                    </div>
                  </label>
                </div>

                {eligibilityMode === 'custom' && (
                  <div className="flex items-center gap-1.5 p-2 bg-white rounded-xl border border-slate-200">
                    <span className="text-[11px] font-semibold text-slate-500 mr-1">Permit Batches:</span>
                    {allowedHostelYears.map((y) => {
                      const isChecked = customYears.includes(y);
                      return (
                        <button
                          type="button"
                          key={y}
                          onClick={() => toggleCustomYear(y)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isChecked
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'} Year
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* STEP 2: ROOM SPECIFICATION */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3.5">
              <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <DoorOpen className="w-4 h-4 text-indigo-600" />
                <span>2. Room Parameters & Bed Capacity</span>
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Starting Room #</label>
                  <input
                    type="number"
                    value={startRoomNumber}
                    onChange={(e) => setStartRoomNumber(e.target.value)}
                    min="1"
                    required
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-indigo-600 outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Number of Rooms</label>
                  <input
                    type="number"
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    min="1"
                    max="100"
                    required
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-indigo-600 outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Beds per Room</label>
                  <select
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-indigo-600 outline-hidden"
                  >
                    <option value={1}>1 Bed (Single)</option>
                    <option value={2}>2 Beds (Double)</option>
                    <option value={3}>3 Beds (Triple)</option>
                    <option value={4}>4 Beds (Four-Bed)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Semester Fee (₹)</label>
                  <input
                    type="number"
                    value={pricePerSemester}
                    onChange={(e) => setPricePerSemester(e.target.value)}
                    min="1000"
                    step="500"
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-indigo-600 focus:border-indigo-600 outline-hidden"
                  />
                </div>
              </div>

              {/* Quick Count Selector */}
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[10px] text-slate-400 font-semibold mr-1">Quick Count:</span>
                {[10, 15, 20, 25, 30].map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    onClick={() => setCount(preset)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                      Number(count) === preset
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {preset} Rooms
                  </button>
                ))}
              </div>
            </div>

            {/* STEP 3: LIVE PREVIEW ACCORDION */}
            <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-950 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>3. Generation Preview Summary</span>
                </span>
                <div className="flex items-center gap-2">
                  <Badge variant="indigo">{previewSequence.length} Rooms</Badge>
                  <Badge variant="success">+{totalBeds} Beds</Badge>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-indigo-100/80 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Numbering Sequence:</span>
                  <span className="font-bold text-slate-900">
                    Room {previewSequence[0]} &rarr; Room {previewSequence[previewSequence.length - 1]}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Floor & Hostel:</span>
                  <span className="font-bold text-slate-900">
                    Floor {floor} • {activeHostel?.name || 'Selected Block'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Total Investment:</span>
                  <span className="font-bold text-indigo-600">
                    ₹{Number(pricePerSemester).toLocaleString()} / bed / sem
                  </span>
                </div>

                {/* Sample Pills Grid */}
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1.5">
                    Rooms to be created ({previewSequence.length} total):
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1 bg-slate-50 rounded-lg">
                    {previewSequence.map((num) => (
                      <span
                        key={num}
                        className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-700 shadow-2xs"
                      >
                        {num} ({capacity}B)
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
              <Button type="button" variant="secondary" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                icon={<Zap className="w-4 h-4" />}
              >
                Generate {previewSequence.length} Rooms ({totalBeds} Beds)
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BulkRoomGeneratorModal;
