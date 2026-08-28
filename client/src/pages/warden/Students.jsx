import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Building2,
  DoorOpen,
  Phone,
  Mail,
  GraduationCap,
  BadgeCheck,
  RefreshCw,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { getWardenStudents } from '../../services/api.js';

const WardenStudents = () => {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      const res = await getWardenStudents({ search: searchTerm });
      if (res.data?.success) {
        setStudents(res.data.data?.students || []);
      }
    } catch (err) {
      console.error('Failed to load resident students:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Hostel Residents</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Resident Students Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse and manage students currently allocated to your assigned residential block.
          </p>
        </div>

        <button
          onClick={fetchStudents}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          <span>Refresh Directory</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search students by name, roll number, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden transition-all"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 shrink-0">
          {students.length} {students.length === 1 ? 'Resident' : 'Residents'}
        </span>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Loading hostel residents from MongoDB...
          </p>
        </div>
      ) : students.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
          <p className="text-base font-bold text-slate-800">No resident students found</p>
          <p className="text-xs text-slate-500">
            Students allocated to this hostel block will appear in this directory.
          </p>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Student Details</th>
                  <th className="py-3.5 px-4">Allocated Room</th>
                  <th className="py-3.5 px-4">Academic Program</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4 sm:px-6">Room Pass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {students.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center text-xs shrink-0">
                          {s.name?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{s.name}</p>
                          <p className="text-[11px] text-slate-500">{s.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {s.allocatedRoom ? (
                        <div>
                          <span className="font-bold text-slate-900 text-sm">
                            Room {s.allocatedRoom.roomNumber}
                          </span>
                          <p className="text-[11px] text-slate-500">
                            Floor {s.allocatedRoom.floor} • {s.allocatedRoom.roomType}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Unallocated</span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-800">{s.course || 'General'}</p>
                      <p className="text-[11px] text-slate-500">
                        {s.year || '1st Year'} • {s.studentId || 'ID: —'}
                      </p>
                    </td>

                    <td className="py-4 px-4">
                      <p className="text-slate-800 font-medium">{s.phone || '—'}</p>
                    </td>

                    <td className="py-4 px-4 sm:px-6">
                      <Badge variant="success" dot>
                        Pass Active
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default WardenStudents;
