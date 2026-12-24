import React, { useEffect, useMemo, useState } from 'react';
import {
  Zap,
  LayoutDashboard,
  Clock,
  Calculator,
  TrendingDown,
  Sparkles,
  Sun,
  Moon,
  Languages,
  LogIn,
  LogOut,
  Database,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';
import { DEFAULT_HOME_APPLIANCES, DEFAULT_KARACHI_AREAS } from './data/karachiData';
import {
  fetchAreas,
  fetchReminders,
  createReminder,
  toggleReminderStatus,
  deleteReminder,
  fetchAppliances,
  createAppliance,
  updateAppliance,
  deleteAppliance,
  replaceAllAppliances,
  fetchBillEstimates,
  createBillEstimate,
  deleteBillEstimate,
  getSavedAreaId,
  saveSelectedAreaId,
} from './services/dataService';
import AuthModal from './components/AuthModal';
import DashboardPage from './pages/DashboardPage';
import SchedulePage from './pages/SchedulePage';
import CalculatorPage from './pages/CalculatorPage';
import TipsPage from './pages/TipsPage';
import AiReaderPage from './pages/AiReaderPage';

function BijliBuddyApp() {
  const { isDark, toggleTheme } = useTheme();
  const { t, toggleLang } = useLanguage();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);

  const [areas, setAreas] = useState(DEFAULT_KARACHI_AREAS);
  const [areasFromDb, setAreasFromDb] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState(
    () => getSavedAreaId() || 'area-gulshan-13d'
  );
  const [reminders, setReminders] = useState([]);
  const [appliances, setAppliances] = useState(DEFAULT_HOME_APPLIANCES);
  const [estimates, setEstimates] = useState([]);

  const [now, setNow] = useState(() => new Date());
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Refresh live power status countdown every 30 seconds
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  // Subscribe to Supabase authentication state changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user || null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => subscription?.unsubscribe();
  }, []);

  // Load public Karachi area schedules and preserve the selected area if valid
  useEffect(() => {
    fetchAreas().then(({ data, fromSupabase }) => {
      setAreas(data);
      setAreasFromDb(fromSupabase);
      setSelectedAreaId((prev) => {
        if (data.some((a) => a.id === prev)) return prev;
        const gulshan = data.find((a) => a.name.toLowerCase().includes('gulshan'));
        return gulshan ? gulshan.id : data[0]?.id;
      });
    });
  }, []);

  // Load reminders, appliances, and saved estimates for the active user or local mode
  useEffect(() => {
    fetchReminders(user).then(setReminders);
    fetchAppliances(user).then(setAppliances);
    fetchBillEstimates(user).then(setEstimates);
  }, [user]);

  const selectedArea = useMemo(
    () => areas.find((a) => a.id === selectedAreaId) || areas[0] || null,
    [areas, selectedAreaId]
  );

  const handleSelectArea = (areaId) => {
    setSelectedAreaId(areaId);
    saveSelectedAreaId(areaId);
  };

  const handleAddReminder = async (payload) => {
    const created = await createReminder(user, payload);
    setReminders((prev) => [created, ...prev]);
  };

  const handleToggleReminder = async (id, nextActive) => {
    const updated = await toggleReminderStatus(user, id, nextActive);
    if (updated) {
      setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
    }
  };

  const handleDeleteReminder = async (id) => {
    await deleteReminder(user, id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddAppliance = async (payload) => {
    const created = await createAppliance(user, payload);
    setAppliances((prev) => [...prev, created]);
  };

  const handleUpdateAppliance = async (id, patch) => {
    setAppliances((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    try {
      await updateAppliance(user, id, patch);
    } catch (err) {
      showToast(err?.message || 'Sync error', 'error');
    }
  };

  const handleDeleteAppliance = async (id) => {
    await deleteAppliance(user, id);
    setAppliances((prev) => prev.filter((a) => a.id !== id));
  };

  const handleLoadDefaults = async () => {
    const next = await replaceAllAppliances(user, DEFAULT_HOME_APPLIANCES);
    setAppliances(next);
  };

  const handleClearAllAppliances = async () => {
    await replaceAllAppliances(user, []);
    setAppliances([]);
  };

  const handleSaveEstimate = async (payload) => {
    const created = await createBillEstimate(user, payload);
    setEstimates((prev) => [created, ...prev]);
  };

  const handleDeleteEstimate = async (id) => {
    await deleteBillEstimate(user, id);
    setEstimates((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  };

  const navItems = [
    { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { id: 'schedule', label: t('navSchedule'), icon: Clock },
    { id: 'calculator', label: t('navCalculator'), icon: Calculator },
    { id: 'tips', label: t('navTips'), icon: TrendingDown },
    { id: 'ai-reader', label: t('navAiReader'), icon: Sparkles },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#0B1120]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-md shadow-amber-500/25">
              <Zap className="w-5 h-5 fill-slate-950" />
            </div>
            <div className="text-start hidden sm:block">
              <div className="text-base font-extrabold tracking-tight leading-none text-slate-900 dark:text-white">
                {t('brandName')}
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                CodeStorm Karachi
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-white dark:bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-600 dark:text-slate-950' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div
              title={isSupabaseConfigured ? t('supabaseConnected') : t('demoMode')}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                isSupabaseConfigured && (user || areasFromDb)
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Database className="w-3 h-3" />
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span>{isSupabaseConfigured ? 'Supabase' : 'Demo'}</span>
            </div>

            <button
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
              aria-label="Toggle language"
            >
              <Languages className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('switchLang')}</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-400 border border-slate-200 dark:border-slate-700 transition-colors"
              aria-label={isDark ? t('lightMode') : t('darkMode')}
              title={isDark ? t('lightMode') : t('darkMode')}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-rose-600 text-white text-xs font-bold transition-colors"
                title={user.email}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('signOut')}</span>
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('signIn')}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-10">
        {activeTab === 'dashboard' && (
          <DashboardPage
            selectedArea={selectedArea}
            appliances={appliances}
            reminders={reminders}
            estimates={estimates}
            now={now}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'schedule' && (
          <SchedulePage
            areas={areas}
            selectedArea={selectedArea}
            onSelectArea={handleSelectArea}
            reminders={reminders}
            onAddReminder={handleAddReminder}
            onToggleReminder={handleToggleReminder}
            onDeleteReminder={handleDeleteReminder}
            now={now}
            showToast={showToast}
          />
        )}
        {activeTab === 'calculator' && (
          <CalculatorPage
            appliances={appliances}
            onAddAppliance={handleAddAppliance}
            onUpdateAppliance={handleUpdateAppliance}
            onDeleteAppliance={handleDeleteAppliance}
            onLoadDefaults={handleLoadDefaults}
            onClearAll={handleClearAllAppliances}
            estimates={estimates}
            onSaveEstimate={handleSaveEstimate}
            onDeleteEstimate={handleDeleteEstimate}
            showToast={showToast}
          />
        )}
        {activeTab === 'tips' && (
          <TipsPage appliances={appliances} onNavigate={setActiveTab} />
        )}
        {activeTab === 'ai-reader' && (
          <AiReaderPage onSaveEstimate={handleSaveEstimate} showToast={showToast} />
        )}
      </main>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md">
        <div className="grid grid-cols-5 h-16 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                  isActive
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[68px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <footer className="hidden lg:block border-t border-slate-200/70 dark:border-slate-800/70 py-4 text-center text-xs text-slate-500 dark:text-slate-500">
        {t('brandName')} • {t('brandTagline')} •{' '}
        {isSupabaseConfigured && user ? `${t('supabaseConnected')} (${user.email})` : t('savedLocalNote')}
      </footer>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(u) => {
          setUser(u);
          showToast(t('authSuccessSignIn'), 'success');
        }}
      />

      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 end-4 z-50 max-w-sm animate-bounce-once">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-amber-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BijliBuddyApp />
      </LanguageProvider>
    </ThemeProvider>
  );
}
