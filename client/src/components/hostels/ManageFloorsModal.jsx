import { useState, useMemo } from 'react';
import {
  Layers,
  Building2,
  Plus,
  DoorOpen,
  Users,
  GraduationCap,
  Sparkles,
  Zap,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
} from 'lucide-react';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';

const ManageFloorsModal = ({
  isOpen,
  onClose,
  hostel,
  rooms = [],
  onOpenBulkGenerator,
  onEditRoom,
}) => {
  if (!isOpen || !hostel) return null;

  // Compute floor-by-floor statistics from real database rooms
  const floorStats = useMemo(() => {
    const hostelRooms = rooms.filter(
      (r) => (r.hostel?._id || r.hostel) === hostel._id
    );

    const floorMap = {};

    // Collect all floors from existing rooms + floorRules
    hostelRooms.forEach((r) => {
      const fl = Number(r.floor) || 1;
      if (!floorMap[fl]) {
        floorMap[fl] = {
          floor: fl,
          rooms: [],
          totalCapacity: 0,
          occupiedBeds: 0,
        };
      }
      floorMap[fl].rooms.push(r);
      floorMap[fl].totalCapacity += Number(r.capacity) || 0;
      floorMap[fl].occupiedBeds += Number(r.occupied) || 0;
    });

    // Also include any floors configured in floorRules that might not yet have rooms
    (hostel.floorRules || []).forEach((rule) => {
      const fl = Number(rule.floor);
      if (!floorMap[fl]) {
        floorMap[fl] = {
          floor: fl,
          rooms: [],
          totalCapacity: 0,
          occupiedBeds: 0,
        };
      }
    });

    return Object.values(floorMap).sort((a, b) => a.floor - b.floor);
  }, [hostel, rooms]);

  const allowedHostelYears = hostel.allowedYears || [1, 2, 3, 4];

  const getFloorEligibilityLabel = (floorNum) => {
    const rule = hostel.floorRules?.find((r) => r.floor === floorNum);
    if (!rule || !rule.allowedYears || rule.allowedYears.length === 0) {
      return 'Same as Hostel (' + allowedHostelYears.map((y) => `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'}Y`).join(', ') + ')';
    }
    return rule.allowedYears.map((y) => `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'} Year`).join(', ');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  {hostel.name}
                </h2>
                <Badge variant={hostel.gender === 'female' ? 'rose' : 'indigo'}>
                  {hostel.gender === 'female' ? 'Girls Block' : 'Boys Block'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Floor-by-floor occupancy overview and bulk room management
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

        {/* Action Header */}
        <div className="flex items-center justify-between p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 text-xs">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-900">Hostel Capacity Summary:</span>
            <p className="text-slate-600">
              {floorStats.reduce((a, f) => a + f.rooms.length, 0)} Rooms •{' '}
              {floorStats.reduce((a, f) => a + f.totalCapacity, 0)} Total Beds •{' '}
              <strong className="text-emerald-600">
                {floorStats.reduce((a, f) => a + Math.max(0, f.totalCapacity - f.occupiedBeds), 0)} Vacant
              </strong>
            </p>
          </div>
          <Button
            size="sm"
            variant="primary"
            icon={<Zap className="w-3.5 h-3.5" />}
            onClick={() => {
              onClose();
              if (onOpenBulkGenerator) {
                onOpenBulkGenerator(hostel._id, floorStats.length + 1);
              }
            }}
          >
            + Add Floor & Generate
          </Button>
        </div>

        {/* Floors Grid */}
        {floorStats.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl space-y-3">
            <DoorOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800">No rooms or floors generated yet</p>
            <p className="text-xs text-slate-500">
              Use the bulk generator to set up your first floor with rooms in a single click.
            </p>
            <Button
              size="md"
              variant="primary"
              icon={<Zap className="w-4 h-4" />}
              onClick={() => {
                onClose();
                if (onOpenBulkGenerator) onOpenBulkGenerator(hostel._id, 1);
              }}
            >
              Generate Floor 1 Rooms
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {floorStats.map((fl) => {
              const vacant = Math.max(0, fl.totalCapacity - fl.occupiedBeds);
              const occupancyRate =
                fl.totalCapacity > 0
                  ? Math.round((fl.occupiedBeds / fl.totalCapacity) * 100)
                  : 0;

              return (
                <div
                  key={fl.floor}
                  className="p-4 bg-slate-50 hover:bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-xs transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-black flex items-center justify-center text-sm shadow-2xs">
                        F{fl.floor}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">Floor {fl.floor}</h4>
                          <span className="text-xs font-semibold text-slate-500">
                            ({fl.rooms.length} Rooms • {fl.totalCapacity} Beds)
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          <GraduationCap className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>Eligibility: <strong>{getFloorEligibilityLabel(fl.floor)}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<Zap className="w-3.5 h-3.5 text-amber-500" />}
                        onClick={() => {
                          onClose();
                          if (onOpenBulkGenerator) {
                            onOpenBulkGenerator(hostel._id, fl.floor);
                          }
                        }}
                      >
                        + Generate More Rooms
                      </Button>
                    </div>
                  </div>

                  {/* Occupancy and Live Rooms strip */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>Occupancy: {fl.occupiedBeds} / {fl.totalCapacity} Beds</span>
                      <span className="text-emerald-600 font-bold">{vacant} Beds Vacant ({occupancyRate}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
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

                  {/* Room Pills Sample */}
                  {fl.rooms.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {fl.rooms.slice(0, 12).map((r) => (
                        <span
                          key={r._id}
                          className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-semibold text-slate-700"
                        >
                          {r.roomNumber} ({r.occupied}/{r.capacity})
                        </span>
                      ))}
                      {fl.rooms.length > 12 && (
                        <span className="px-2 py-0.5 bg-indigo-50 text-[10px] font-bold text-indigo-700 rounded">
                          +{fl.rooms.length - 12} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageFloorsModal;
