import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Building2,
  DoorOpen,
  GraduationCap,
  Mail,
  Phone,
  Filter,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { getStudents, getHostels } from '../../services/api.js';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [allocationFilter, setAllocationFilter] = useState('All');
  const [hostelFilter, setHostelFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [studentsRes, hostelsRes] = await Promise.all([
        getStudents({ search: searchTerm }),
        getHostels(),
      ]);

      if (studentsRes.data?.success) {
        setStudents(studentsRes.data.data?.students || []);
      }
      if (hostelsRes.data?.success) {
        setHostels(hostelsRes.data.data?.hostels || []);
      }
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const filteredStudents = students.filter((s) => {
    if (allocationFilter === 'Allocated' && !s.allocatedRoom) return false;
    if (allocationFilter === 'Unallocated' && s.allocatedRoom) return false;
    if (yearFilter && s.year !== yearFilter) return false;
    if (hostelFilter && s.allocatedRoom?.hostel?._id !== hostelFilter) return false;
    return true;
  });

  const allocatedCount = students.filter((s) => s.allocatedRoom).length;
  const unallocatedCount = students.length - allocatedCount;

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Student Registry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Registered Students Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Search students, track academic programs, contact profiles, and room pass allocations.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* 3 Status Quick Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1">
          <p className="text-xs font-semibold text-slate-500">Total Registered</p>
          <p className="text-2xl font-black text-slate-900">{students.length}</p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1">
          <p className="text-xs font-semibold text-slate-500">Active Room Passes</p>
          <p className="text-2xl font-black text-emerald-600">{allocatedCount}</p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1">
          <p className="text-xs font-semibold text-slate-500">Unallocated Students</p>
          <p className="text-2xl font-black text-amber-600">{unallocatedCount}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search students by name, roll number, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Allocation filter buttons */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {['All', 'Allocated', 'Unallocated'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setAllocationFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  allocationFilter === st
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            value={hostelFilter}
            onChange={(e) => setHostelFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-hidden"
          >
            <option value="">All Hostels</option>
            {hostels.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name} ({h.code})
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-hidden"
          >
            <option value="">All Academic Years</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Loading students registry from database...
          </p>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
          <p className="text-base font-bold text-slate-800">No students match your filters</p>
          <p className="text-xs text-slate-500">Try changing your search keyword or clearing filters.</p>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Student Details</th>
                  <th className="py-3.5 px-4">Allocated Residence</th>
                  <th className="py-3.5 px-4">Academic Program</th>
                  <th className="py-3.5 px-4">Contact Details</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Pass Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredStudents.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0">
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
                          <p className="font-bold text-slate-900">
                            Room {s.allocatedRoom.roomNumber} (Floor {s.allocatedRoom.floor})
                          </p>
                          <p className="text-[11px] text-indigo-600 font-semibold">
                            {s.allocatedRoom.hostel?.name || 'Assigned Wing'}
                          </p>
                        </div>
                      ) : (
                        <span className="text-amber-600 italic font-semibold">Unallocated</span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-800">{s.course || 'Undergraduate'}</p>
                      <p className="text-[11px] text-slate-500">
                        {s.year || '1st Year'} • Roll: {s.studentId || '—'}
                      </p>
                    </td>

                    <td className="py-4 px-4">
                      <p className="text-slate-800 font-medium">{s.phone || '—'}</p>
                    </td>

                    <td className="py-4 px-4 sm:px-6 text-right">
                      <Badge variant={s.allocatedRoom ? 'success' : 'warning'} dot>
                        {s.allocatedRoom ? 'Allocated Pass' : 'Pending Request'}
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

export default AdminStudents;
