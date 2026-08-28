import { useState, useEffect } from 'react';
import { Activity, Database, Server, CheckCircle2, AlertCircle, RefreshCw, Layers } from 'lucide-react';
import { checkHealth, getHostels } from '../../services/api.js';

const SystemStatusBanner = () => {
  const [status, setStatus] = useState({
    loading: true,
    backendOnline: false,
    dbOnline: false,
    dbHost: null,
    hostelCount: 0,
    latency: null,
    errorMessage: null,
    lastChecked: null,
  });

  const runConnectionCheck = async () => {
    setStatus((prev) => ({ ...prev, loading: true, errorMessage: null }));
    const startTime = performance.now();

    try {
      // 1. Check API & DB Health
      const healthRes = await checkHealth();
      const endTime = performance.now();
      const latencyMs = Math.round(endTime - startTime);

      const healthData = healthRes.data?.data;
      const isDbConnected = healthData?.database?.connected;

      // 2. Fetch Hostels from MongoDB
      let fetchedHostelCount = 0;
      try {
        const hostelsRes = await getHostels();
        const hostelsData = hostelsRes.data?.data?.hostels || [];
        fetchedHostelCount = hostelsData.length;
      } catch (err) {
        console.warn('Hostels fetch warning:', err);
      }

      setStatus({
        loading: false,
        backendOnline: true,
        dbOnline: isDbConnected,
        dbHost: healthData?.database?.host || 'MongoDB Atlas',
        hostelCount: fetchedHostelCount,
        latency: latencyMs,
        errorMessage: null,
        lastChecked: new Date().toLocaleTimeString(),
      });
    } catch (err) {
      console.error('Connection check failed:', err);
      setStatus({
        loading: false,
        backendOnline: false,
        dbOnline: false,
        dbHost: null,
        hostelCount: 0,
        latency: null,
        errorMessage: err.message || 'Unable to connect to Express backend server.',
        lastChecked: new Date().toLocaleTimeString(),
      });
    }
  };

  useEffect(() => {
    runConnectionCheck();
  }, []);

  return (
    <div className="w-full bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Title and Pipeline Indicator */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Phase 2 Integration Pipeline
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Live Verification
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800">
              React Frontend <span className="text-slate-400">→</span> Express REST API{' '}
              <span className="text-slate-400">→</span> MongoDB Atlas
            </p>
          </div>
        </div>

        {/* Action button */}
        <button
          onClick={runConnectionCheck}
          disabled={status.loading}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-200 transition-colors disabled:opacity-50 cursor-pointer self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${status.loading ? 'animate-spin text-indigo-600' : ''}`} />
          <span>{status.loading ? 'Testing...' : 'Re-test Pipeline'}</span>
        </button>
      </div>

      {/* Pipeline Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
        {/* 1. React Frontend */}
        <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-100/70 text-sky-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">React Client</p>
              <p className="text-xs font-bold text-slate-800">Vite (Port 5173)</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active</span>
          </div>
        </div>

        {/* 2. Express Backend */}
        <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                status.backendOnline ? 'bg-indigo-100/70 text-indigo-600' : 'bg-rose-100 text-rose-600'
              }`}
            >
              <Server className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Express API</p>
              <p className="text-xs font-bold text-slate-800">
                {status.backendOnline ? (
                  <span>
                    Port 5000{' '}
                    {status.latency !== null && (
                      <span className="text-[10px] text-slate-400 font-normal">({status.latency}ms)</span>
                    )}
                  </span>
                ) : (
                  <span className="text-rose-600">Offline</span>
                )}
              </p>
            </div>
          </div>
          <div
            className={`flex items-center gap-1 text-[11px] font-bold ${
              status.backendOnline ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {status.backendOnline ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Connected</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Error</span>
              </>
            )}
          </div>
        </div>

        {/* 3. MongoDB Atlas */}
        <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                status.dbOnline ? 'bg-emerald-100/70 text-emerald-600' : 'bg-rose-100 text-rose-600'
              }`}
            >
              <Database className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">MongoDB Atlas</p>
              <p className="text-xs font-bold text-slate-800">
                {status.dbOnline ? (
                  <span>
                    {status.hostelCount} {status.hostelCount === 1 ? 'Hostel' : 'Hostels'} Loaded
                  </span>
                ) : (
                  <span className="text-rose-600">Disconnected</span>
                )}
              </p>
            </div>
          </div>
          <div
            className={`flex items-center gap-1 text-[11px] font-bold ${
              status.dbOnline ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {status.dbOnline ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Live DB</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Failed</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Error / Offline Alert banner if any */}
      {status.errorMessage && (
        <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Backend Unreachable:</span> {status.errorMessage}
            <span className="block text-[11px] text-rose-600 mt-0.5">
              Ensure the backend server is running via `npm run dev` in the `server/` directory.
            </span>
          </div>
        </div>
      )}

      {status.lastChecked && (
        <div className="mt-2.5 text-right">
          <span className="text-[10px] text-slate-400">
            Last verified: {status.lastChecked} • Target: <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-600">GET /api/hostels</code>
          </span>
        </div>
      )}
    </div>
  );
};

export default SystemStatusBanner;
