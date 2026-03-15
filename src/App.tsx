import React, { useState, useEffect } from 'react';
import { Search, Download, Loader2, AlertCircle, CheckCircle2, FileText, ExternalLink, Eye, X, User, Phone, Mail, MapPin, Calendar, Briefcase, GraduationCap, Languages, Award, Monitor, Settings as SettingsIcon, LogOut, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Settings {
  baseUrl: string;
  accentColor: string;
}

interface ExtractionResult {
  id: number;
  name: string;
  mobile: string;
  subject: string;
  applicationId: string;
  rollNo?: string;
  email?: string;
  fatherName?: string;
  motherName?: string;
  nid?: string;
  dob?: string;
  gender?: string;
  address?: string;
  district?: string;
  division?: string;
  academicHistory?: any[];
  workHistory?: any[];
  teachingExperience?: any[];
  languageSkills?: any[];
  ntrca?: any[];
  reasons?: string;
  strengths?: string;
  computerSkills?: string;
  hobbies?: string;
  imageUrl?: string;
  officeUseData?: Record<string, string>;
  url: string;
}

interface Summary {
  totalScanned: number;
  totalMatching: number;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [settings, setSettings] = useState<Settings>({
    baseUrl: 'https://www.ndmscbd.org/application-print/',
    accentColor: '#141414'
  });
  const [showSettings, setShowSettings] = useState(false);

  const [startId, setStartId] = useState('');
  const [endId, setEndId] = useState('');
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ExtractionResult[]>([]);
  const [filters, setFilters] = useState({
    name: '',
    educationType: '',
    institution: ''
  });
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<ExtractionResult | null>(null);

  const [activeTab, setActiveTab] = useState<'extract' | 'results' | 'settings'>('extract');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginForm.username === 'shovo921' && loginForm.password === 'shovo921') {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid username or password');
    }
  };

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults([]);
    setSummary(null);

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startId, endId, subject, baseUrl: settings.baseUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to extract data');
      }

      setResults(data.results);
      setSummary({
        totalScanned: data.totalScanned,
        totalMatching: data.totalMatching,
      });
      setActiveTab('results'); // Switch to results tab on success
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (results.length === 0) return;

    const headers = ['ID', 'Name', 'Mobile', 'Subject', 'URL'];
    const csvContent = [
      headers.join(','),
      ...results.map(r => [
        r.id,
        `"${r.name.replace(/"/g, '""')}"`,
        `"${r.mobile}"`,
        `"${r.subject.replace(/"/g, '""')}"`,
        r.url
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `extraction_results_${startId}_to_${endId}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F5F5F4] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 border border-[#141414]/5"
        >
          <div className="flex flex-col items-center gap-6 mb-10">
            <div className="w-16 h-16 bg-[#141414] rounded-2xl flex items-center justify-center shadow-lg">
              <Lock className="text-[#F5F5F4] w-8 h-8" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-black tracking-tight">Admin Login</h1>
              <p className="text-sm text-[#141414]/40 font-medium mt-1">Data Extraction Assistant</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#141414]/40 ml-1">Username</label>
              <input
                type="text"
                required
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                className="w-full px-5 py-4 rounded-2xl border border-[#141414]/10 focus:border-[#141414] focus:ring-0 transition-all outline-none bg-[#F5F5F4]/50 font-medium"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#141414]/40 ml-1">Password</label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-5 py-4 rounded-2xl border border-[#141414]/10 focus:border-[#141414] focus:ring-0 transition-all outline-none bg-[#F5F5F4]/50 font-medium"
              />
            </div>
            
            {loginError && (
              <p className="text-xs font-bold text-red-500 text-center">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-[#141414] text-[#F5F5F4] rounded-2xl font-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-[#141414]/20"
            >
              Login to Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#F5F5F4] flex flex-col" style={{ '--accent': settings.accentColor } as any}>
      {/* App Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 px-6 py-4 border-b border-[#141414]/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm" style={{ backgroundColor: settings.accentColor }}>
            <FileText className="text-[#F5F5F4] w-5 h-5" />
          </div>
          <h1 className="text-base font-black tracking-tight uppercase">
            {activeTab === 'extract' ? 'Scanner' : activeTab === 'results' ? 'Database' : 'Settings'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'results' && results.length > 0 && (
            <button
              onClick={exportToCSV}
              className="p-2 bg-[#141414] text-[#F5F5F4] rounded-lg shadow-sm"
              style={{ backgroundColor: settings.accentColor }}
            >
              <Download className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsLoggedIn(false)}
            className="p-2 bg-red-50 text-red-500 rounded-lg"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area (Tabbed) */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'extract' && (
            <motion.div
              key="extract"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute inset-0 overflow-y-auto p-6 space-y-6"
            >
              <section className="bg-white rounded-3xl p-6 shadow-sm border border-[#141414]/5 space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-[#F5F5F4] flex items-center justify-center">
                    <Search className="w-5 h-5 opacity-40" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">New Scan</h2>
                    <p className="text-xs text-[#141414]/40 font-medium">Configure extraction range</p>
                  </div>
                </div>

                <form onSubmit={handleExtract} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/30 ml-1">Start ID</label>
                      <input
                        type="number"
                        required
                        value={startId}
                        onChange={(e) => setStartId(e.target.value)}
                        className="w-full px-5 py-4 rounded-2xl border border-[#141414]/10 focus:border-[#141414] outline-none bg-[#F5F5F4]/50 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/30 ml-1">End ID</label>
                      <input
                        type="number"
                        required
                        value={endId}
                        onChange={(e) => setEndId(e.target.value)}
                        className="w-full px-5 py-4 rounded-2xl border border-[#141414]/10 focus:border-[#141414] outline-none bg-[#F5F5F4]/50 font-bold"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/30 ml-1">Subject Filter</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-5 py-4 rounded-2xl border border-[#141414]/10 focus:border-[#141414] outline-none bg-[#F5F5F4]/50 font-bold"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-5 bg-[#141414] text-[#F5F5F4] rounded-2xl font-black hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3 shadow-xl shadow-[#141414]/10"
                    style={{ backgroundColor: settings.accentColor }}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Search className="w-6 h-6" />
                        Run Extraction
                      </>
                    )}
                  </button>
                </form>
              </section>

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border border-red-100 text-red-600 p-5 rounded-3xl flex items-start gap-4"
                >
                  <AlertCircle className="w-6 h-6 shrink-0" />
                  <p className="text-sm font-bold">{error}</p>
                </motion.div>
              )}

              {summary && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#141414] text-[#F5F5F4] p-6 rounded-3xl space-y-6 shadow-2xl"
                  style={{ backgroundColor: settings.accentColor }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <h3 className="font-black uppercase tracking-widest text-sm">Scan Complete</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                      <p className="text-[10px] uppercase tracking-widest font-black opacity-50 mb-1">Scanned</p>
                      <p className="text-3xl font-black">{summary.totalScanned}</p>
                    </div>
                    <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                      <p className="text-[10px] uppercase tracking-widest font-black opacity-50 mb-1">Matching</p>
                      <p className="text-3xl font-black">{summary.totalMatching}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveTab('results')}
                    className="w-full py-3 bg-white text-[#141414] rounded-xl font-black text-sm uppercase tracking-widest"
                  >
                    View Results
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="absolute inset-0 overflow-y-auto p-4 space-y-4"
            >
              {results.length > 0 ? (
                <div className="space-y-6">
                  {/* Filters */}
                  <div className="bg-white p-4 rounded-2xl border border-[#141414]/5 space-y-4">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#141414]/30 mb-2">
                      <Search className="w-3 h-3" /> Filter Results
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      <input
                        type="text"
                        value={filters.name}
                        onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                        placeholder="Filter by Name"
                        className="w-full px-4 py-3 bg-[#F5F5F4]/50 rounded-xl text-sm font-bold border border-transparent focus:border-[#141414]/10 focus:bg-white transition-all outline-none"
                      />
                      <input
                        type="text"
                        value={filters.educationType}
                        onChange={(e) => setFilters({ ...filters, educationType: e.target.value })}
                        placeholder="Filter by Education (e.g. SSC, B.Sc)"
                        className="w-full px-4 py-3 bg-[#F5F5F4]/50 rounded-xl text-sm font-bold border border-transparent focus:border-[#141414]/10 focus:bg-white transition-all outline-none"
                      />
                      <input
                        type="text"
                        value={filters.institution}
                        onChange={(e) => setFilters({ ...filters, institution: e.target.value })}
                        placeholder="Filter by Institution"
                        className="w-full px-4 py-3 bg-[#F5F5F4]/50 rounded-xl text-sm font-bold border border-transparent focus:border-[#141414]/10 focus:bg-white transition-all outline-none"
                      />
                    </div>
                    {(filters.name || filters.educationType || filters.institution) && (
                      <button
                        onClick={() => setFilters({ name: '', educationType: '', institution: '' })}
                        className="text-[10px] font-bold uppercase tracking-widest text-red-500 hover:underline"
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {results
                      .filter(app => {
                        const nameMatch = app.name.toLowerCase().includes(filters.name.toLowerCase());
                        const eduMatch = !filters.educationType || app.academicHistory?.some(edu => 
                          Object.values(edu).some(val => String(val).toLowerCase().includes(filters.educationType.toLowerCase()))
                        );
                        const instMatch = !filters.institution || app.academicHistory?.some(edu => 
                          Object.values(edu).some(val => String(val).toLowerCase().includes(filters.institution.toLowerCase()))
                        );
                        return nameMatch && eduMatch && instMatch;
                      })
                      .map((result, idx) => (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-white p-4 rounded-2xl border border-[#141414]/5 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-transform"
                      onClick={() => setSelectedApp(result)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#F5F5F4] rounded-xl flex items-center justify-center font-black text-xs text-[#141414]/30">
                          {result.id}
                        </div>
                        <div>
                          <h3 className="font-bold text-sm leading-tight">{result.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black uppercase tracking-tighter text-[#141414]/40">{result.subject}</span>
                            <span className="w-1 h-1 rounded-full bg-[#141414]/10" />
                            <span className="text-[10px] font-bold text-[#141414]/40">{result.mobile}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-[#F5F5F4] rounded-lg">
                          <Eye className="w-4 h-4 opacity-40" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-12 space-y-6">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-inner border border-[#141414]/5">
                    <Search className="w-10 h-10 text-[#141414]/5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-black text-lg">No Records Found</h3>
                    <p className="text-sm text-[#141414]/40 font-medium">Start a new scan to populate your database.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('extract')}
                    className="px-8 py-3 bg-[#141414] text-[#F5F5F4] rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg"
                    style={{ backgroundColor: settings.accentColor }}
                  >
                    Go to Scanner
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="absolute inset-0 overflow-y-auto p-6 space-y-8"
            >
              <section className="bg-white rounded-3xl p-6 shadow-sm border border-[#141414]/5 space-y-8">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-[#F5F5F4] flex items-center justify-center">
                    <SettingsIcon className="w-5 h-5 opacity-40" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Preferences</h2>
                    <p className="text-xs text-[#141414]/40 font-medium">Customize your experience</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/30 ml-1">Target Website</label>
                    <div className="grid grid-cols-1 gap-3">
                      {[
                        { id: 'ndmscbd', label: 'NDMSCBD', url: 'https://www.ndmscbd.org/application-print/' },
                        { id: 'jidsbd', label: 'JIDSBD', url: 'https://www.jidsbd.org/application-print/' }
                      ].map((site) => (
                        <button
                          key={site.id}
                          onClick={() => setSettings({ ...settings, baseUrl: site.url })}
                          className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                            settings.baseUrl === site.url 
                              ? 'border-[#141414] bg-[#141414] text-white' 
                              : 'border-[#141414]/10 bg-[#F5F5F4]/50 text-[#141414]/60'
                          }`}
                          style={settings.baseUrl === site.url ? { backgroundColor: settings.accentColor, borderColor: settings.accentColor } : {}}
                        >
                          <span className="font-bold text-sm">{site.label}</span>
                          {settings.baseUrl === site.url && <CheckCircle2 className="w-4 h-4" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/30 ml-1">Accent Color</label>
                    <div className="bg-[#F5F5F4]/50 p-4 rounded-2xl border border-[#141414]/10 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <input 
                          type="color"
                          value={settings.accentColor}
                          onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                          className="w-10 h-10 rounded-xl border-none cursor-pointer bg-transparent"
                        />
                        <span className="text-sm font-mono font-black">{settings.accentColor}</span>
                      </div>
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: settings.accentColor }} />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#141414]/5 space-y-4">
                  <div className="flex flex-col items-center text-center space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/20">App Version 2.0.0</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/20">
                      Made with ❤️ by <a href="https://github.com/shovo921" target="_blank" rel="noopener noreferrer" className="text-[#141414]/40 underline">Shovo</a>
                    </p>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-[#141414]/5 px-6 py-3 flex items-center justify-around pb-8">
        <NavButton 
          active={activeTab === 'extract'} 
          onClick={() => setActiveTab('extract')} 
          icon={<Search />} 
          label="Scanner" 
          color={settings.accentColor}
        />
        <NavButton 
          active={activeTab === 'results'} 
          onClick={() => setActiveTab('results')} 
          icon={<FileText />} 
          label="Data" 
          color={settings.accentColor}
        />
        <NavButton 
          active={activeTab === 'settings'} 
          onClick={() => setActiveTab('settings')} 
          icon={<SettingsIcon />} 
          label="Settings" 
          color={settings.accentColor}
        />
      </nav>

      {/* View Modal */}
      <AnimatePresence>
        {selectedApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedApp(null)}
              className="absolute inset-0 bg-[#141414]/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-[#141414]/5 flex items-center justify-between bg-[#F5F5F4]/30">
                <div className="flex items-center gap-4">
                  {selectedApp.imageUrl ? (
                    <img 
                      src={selectedApp.imageUrl} 
                      alt={selectedApp.name} 
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#141414] shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-[#141414] rounded-2xl flex items-center justify-center text-[#F5F5F4]">
                      <User className="w-8 h-8" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-bold">{selectedApp.name}</h2>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-[10px] font-black text-[#141414]/40 uppercase tracking-widest">ID: {selectedApp.applicationId}</p>
                      <p className="text-[10px] font-black text-[#141414]/40 uppercase tracking-widest">Roll: {selectedApp.rollNo}</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="p-2 hover:bg-[#141414]/5 rounded-xl transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-12">
                {/* Office Use Section */}
                {selectedApp.officeUseData && Object.keys(selectedApp.officeUseData).length > 0 && (
                  <section className="bg-[#141414] text-[#F5F5F4] p-6 rounded-3xl">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-3 h-3" /> Office Use Section
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                      {Object.entries(selectedApp.officeUseData).map(([key, val]) => (
                        <div key={key} className="space-y-1">
                          <p className="text-[9px] font-bold uppercase opacity-50 truncate" title={key}>{key}</p>
                          <p className="text-sm font-bold">{val || '-'}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Basic Info Grid */}
                <section>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-6 flex items-center gap-2">
                    <User className="w-3 h-3" /> Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <InfoItem icon={<Phone />} label="Mobile" value={selectedApp.mobile} />
                    <InfoItem icon={<Mail />} label="Email" value={selectedApp.email} />
                    <InfoItem icon={<Calendar />} label="Date of Birth" value={selectedApp.dob} />
                    <InfoItem icon={<User />} label="Father's Name" value={selectedApp.fatherName} />
                    <InfoItem icon={<User />} label="Mother's Name" value={selectedApp.motherName} />
                    <InfoItem icon={<Award />} label="NID" value={selectedApp.nid} />
                    <InfoItem icon={<MapPin />} label="Address" value={selectedApp.address} className="md:col-span-2" />
                    <InfoItem icon={<MapPin />} label="District/Division" value={`${selectedApp.district}, ${selectedApp.division}`} />
                  </div>
                </section>

                {/* Academic History */}
                {selectedApp.academicHistory && selectedApp.academicHistory.length > 0 && (
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-6 flex items-center gap-2">
                      <GraduationCap className="w-3 h-3" /> Education (Academic History)
                    </h3>
                    <div className="border border-[#141414]/5 rounded-2xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#F5F5F4]/50">
                          <tr>
                            {Object.keys(selectedApp.academicHistory[0]).map(h => (
                              <th key={h} className="px-4 py-3 font-bold text-[#141414]/40 text-[10px] uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141414]/5">
                          {selectedApp.academicHistory.map((row, i) => (
                            <tr key={i} className="hover:bg-[#F5F5F4]/30 transition-colors">
                              {Object.values(row).map((v: any, j) => (
                                <td key={j} className="px-4 py-3 font-medium">{v}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* NTRCA */}
                {selectedApp.ntrca && selectedApp.ntrca.length > 0 && (
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-6 flex items-center gap-2">
                      <Award className="w-3 h-3" /> NTRCA Details
                    </h3>
                    <div className="border border-[#141414]/5 rounded-2xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#F5F5F4]/50">
                          <tr>
                            {Object.keys(selectedApp.ntrca[0]).map(h => (
                              <th key={h} className="px-4 py-3 font-bold text-[#141414]/40 text-[10px] uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141414]/5">
                          {selectedApp.ntrca.map((row, i) => (
                            <tr key={i} className="hover:bg-[#F5F5F4]/30 transition-colors">
                              {Object.values(row).map((v: any, j) => (
                                <td key={j} className="px-4 py-3 font-medium">{v}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Work History */}
                {selectedApp.workHistory && selectedApp.workHistory.length > 0 && (
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-6 flex items-center gap-2">
                      <Briefcase className="w-3 h-3" /> Work Experience (Work History)
                    </h3>
                    <div className="border border-[#141414]/5 rounded-2xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#F5F5F4]/50">
                          <tr>
                            {Object.keys(selectedApp.workHistory[0]).map(h => (
                              <th key={h} className="px-4 py-3 font-bold text-[#141414]/40 text-[10px] uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141414]/5">
                          {selectedApp.workHistory.map((row, i) => (
                            <tr key={i} className="hover:bg-[#F5F5F4]/30 transition-colors">
                              {Object.values(row).map((v: any, j) => (
                                <td key={j} className="px-4 py-3 font-medium">{v}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Teaching Experience */}
                {selectedApp.teachingExperience && selectedApp.teachingExperience.length > 0 && (
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-6 flex items-center gap-2">
                      <Briefcase className="w-3 h-3" /> Teaching Experience
                    </h3>
                    <div className="border border-[#141414]/5 rounded-2xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#F5F5F4]/50">
                          <tr>
                            {Object.keys(selectedApp.teachingExperience[0]).map(h => (
                              <th key={h} className="px-4 py-3 font-bold text-[#141414]/40 text-[10px] uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141414]/5">
                          {selectedApp.teachingExperience.map((row, i) => (
                            <tr key={i} className="hover:bg-[#F5F5F4]/30 transition-colors">
                              {Object.values(row).map((v: any, j) => (
                                <td key={j} className="px-4 py-3 font-medium">{v}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Language Skills */}
                {selectedApp.languageSkills && selectedApp.languageSkills.length > 0 && (
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-6 flex items-center gap-2">
                      <Languages className="w-3 h-3" /> Language Skills
                    </h3>
                    <div className="border border-[#141414]/5 rounded-2xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#F5F5F4]/50">
                          <tr>
                            {Object.keys(selectedApp.languageSkills[0]).map(h => (
                              <th key={h} className="px-4 py-3 font-bold text-[#141414]/40 text-[10px] uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141414]/5">
                          {selectedApp.languageSkills.map((row, i) => (
                            <tr key={i} className="hover:bg-[#F5F5F4]/30 transition-colors">
                              {Object.values(row).map((v: any, j) => (
                                <td key={j} className="px-4 py-3 font-medium">{v}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Additional Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-4 flex items-center gap-2">
                      <Monitor className="w-3 h-3" /> Computer Skills
                    </h3>
                    <p className="text-sm leading-relaxed text-[#141414]/70 bg-[#F5F5F4]/50 p-4 rounded-2xl border border-[#141414]/5">
                      {selectedApp.computerSkills || 'N/A'}
                    </p>
                  </section>
                  <section>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-4 flex items-center gap-2">
                      <Languages className="w-3 h-3" /> Hobbies & Skills
                    </h3>
                    <p className="text-sm leading-relaxed text-[#141414]/70 bg-[#F5F5F4]/50 p-4 rounded-2xl border border-[#141414]/5">
                      {selectedApp.hobbies || 'N/A'}
                    </p>
                  </section>
                </div>

                <section>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#141414]/30 mb-4 flex items-center gap-2">
                    <FileText className="w-3 h-3" /> Reasons for Application
                  </h3>
                  <p className="text-sm leading-relaxed text-[#141414]/70 bg-[#F5F5F4]/50 p-6 rounded-2xl border border-[#141414]/5 italic">
                    "{selectedApp.reasons || 'N/A'}"
                  </p>
                </section>
              </div>

              <div className="p-6 border-t border-[#141414]/5 bg-[#F5F5F4]/30 flex justify-end gap-4 pb-12">
                <a
                  href={selectedApp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 border border-[#141414]/10 rounded-xl text-sm font-bold hover:bg-[#141414]/5 transition-all flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" /> Open Original
                </a>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="px-8 py-3 bg-[#141414] text-[#F5F5F4] rounded-xl text-sm font-bold hover:bg-[#141414]/90 transition-all"
                  style={{ backgroundColor: settings.accentColor }}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ active, onClick, icon, label, color }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, color: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'scale-110' : 'opacity-40'}`}
      style={{ color: active ? color : undefined }}
    >
      <div className={`p-2 rounded-xl transition-all ${active ? 'bg-current/10' : ''}`}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}

function InfoItem({ icon, label, value, className = "" }: { icon: React.ReactNode, label: string, value?: string, className?: string }) {
  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#141414]/40">
        {React.cloneElement(icon as React.ReactElement, { className: "w-3 h-3" })}
        {label}
      </div>
      <div className="text-sm font-bold text-[#141414]">{value || 'N/A'}</div>
    </div>
  );
}
