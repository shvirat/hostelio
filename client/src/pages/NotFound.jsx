import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button.jsx';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div>
          <span className="text-7xl sm:text-8xl font-black text-indigo-600 tracking-tight">
            404
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
            Page Not Found
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            The page or resource you are looking for has been moved or does not exist.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="primary" fullWidth icon={<Home className="w-4 h-4" />}>
              Go to Home
            </Button>
          </Link>
          <button onClick={() => window.history.back()} className="w-full sm:w-auto">
            <Button variant="secondary" fullWidth icon={<ArrowLeft className="w-4 h-4" />}>
              Go Back
            </Button>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
