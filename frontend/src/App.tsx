import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { LayoutDashboard, Users, FileUp, Activity } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import axios from 'axios';
import { useState } from 'react';
import UploadModal from './components/UploadModal';

// Placeholders for views
import Dashboard from './components/dashboard/Dashboard';

function Sidebar() {
  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed">
      <div className="p-6 flex items-center space-x-3">
        <Activity className="text-primary w-8 h-8" />
        <h1 className="text-2xl font-bold text-white tracking-tight">GSTify</h1>
      </div>
      <nav className="flex-1 px-4 space-y-2 mt-4">
        <Link to="/" className="flex items-center space-x-3 px-4 py-3 bg-primary/10 text-primary rounded-lg transition-colors">
          <LayoutDashboard className="w-5 h-5" />
          <span className="font-medium">Dashboard</span>
        </Link>
        <div className="flex items-center space-x-3 px-4 py-3 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer text-slate-400">
          <Users className="w-5 h-5" />
          <span className="font-medium">Vendors</span>
          <span className="ml-auto text-xs bg-slate-800 px-2 py-0.5 rounded-full">Soon</span>
        </div>
        <div className="flex items-center space-x-3 px-4 py-3 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer text-slate-400">
          <FileUp className="w-5 h-5" />
          <span className="font-medium">Imports</span>
          <span className="ml-auto text-xs bg-slate-800 px-2 py-0.5 rounded-full">Soon</span>
        </div>
      </nav>
      <div className="p-4 border-t border-slate-800 text-sm opacity-60">
        GSTify © 2026
      </div>
    </div>
  );
}

function TopHeader() {
  const [loading, setLoading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const handleIngestMock = async () => {
    setLoading(true);
    try {
      await axios.post('/api/ingest-mock');
      toast.success("Mock Data Ingested! Refreshing dashboard...");
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      toast.error("Failed to ingest mock data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">ITC Risk Intelligence</h2>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setUploadOpen(true)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md font-medium text-sm transition-all border border-slate-200 shadow-sm"
          >
            Import Data
          </button>
          <button
            onClick={handleIngestMock}
            disabled={loading}
            className="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-all shadow-sm disabled:opacity-50"
          >
            {loading ? "Ingesting..." : "Load Demo Data"}
          </button>
          <div className="w-8 h-8 bg-slate-200 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 font-bold text-sm">
            A
          </div>
        </div>
      </header>
      <UploadModal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} />
    </>
  );
}

function App() {
  return (
    <Router>
      <div className="flex bg-slate-50 min-h-screen font-sans">
        <Sidebar />
        <div className="flex-1 ml-64 flex flex-col">
          <TopHeader />
          <main className="p-8 flex-1 overflow-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
            </Routes>
          </main>
        </div>
      </div>
      <Toaster position="top-right" richColors />
    </Router>
  );
}

export default App;
