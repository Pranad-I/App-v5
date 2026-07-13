'use client';

import { useMemo, useState } from 'react';
import {
  Search, Bell, ChevronDown, Menu, ShieldAlert, Info, CheckCircle2,
  Ban, Clock, Monitor, Smartphone, Laptop, Tv, Printer, HelpCircle, Timer,
} from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAppData, type DeviceType } from '@/lib/store';

const deviceIcon: Record<DeviceType, React.ElementType> = {
  phone: Smartphone, laptop: Laptop, computer: Monitor, tv: Tv, printer: Printer, other: HelpCircle,
};

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: string | number; icon: React.ElementType; accent: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

export function QuarantineDashboard() {
  const { quarantine, releaseFromQuarantine, blockPermanently, extendQuarantine } = useAppData();
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState('');
  const [releasedCount, setReleasedCount] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quarantine;
    return quarantine.filter((d) => d.name.toLowerCase().includes(q) || d.ipAddress.includes(q));
  }, [quarantine, query]);

  function handleRelease(id: string) {
    releaseFromQuarantine(id);
    setReleasedCount((c) => c + 1);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed((v) => !v)} aria-label="Toggle sidebar" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <Menu className="h-4 w-4 cursor-pointer" />
            </button>
            <h1 className="text-sm font-bold text-slate-700 dark:text-slate-200">Quarantine</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search quarantined devices..."
                className="h-8 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-600 outline-none placeholder:text-slate-400 focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <ThemeToggle />
            <div className="relative">
              <Bell className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[7px] font-bold text-white">
                {quarantine.length}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600">
                <Monitor className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Admin</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-5 py-4">
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-500/20 dark:bg-blue-500/10">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Quarantined devices are isolated from the rest of your network and can only reach a captive
                portal until reviewed. Devices with an auto-release timer will rejoin their prior segment
                automatically unless blocked first.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatCard label="Currently Quarantined" value={quarantine.length} icon={ShieldAlert} accent="bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" />
              <StatCard label="Pending Auto-Release" value={quarantine.filter((d) => d.autoReleaseIn).length} icon={Timer} accent="bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" />
              <StatCard label="Released This Session" value={releasedCount} icon={CheckCircle2} accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" />
            </div>

            <div className="space-y-2">
              {filtered.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                  No devices are currently quarantined.
                </div>
              )}
              {filtered.map((d) => {
                const Icon = deviceIcon[d.type];
                return (
                  <div key={d.id} className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-500/10">
                          <Icon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{d.name}</p>
                          <p className="text-[11px] text-slate-400">{d.ipAddress}</p>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{d.reason}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Quarantined {d.quarantinedAt}</span>
                            {d.autoReleaseIn && (
                              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400"><Timer className="h-3 w-3" /> Auto-release in {d.autoReleaseIn}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          onClick={() => handleRelease(d.id)}
                          className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Release
                        </button>
                        {d.autoReleaseIn && (
                          <button
                            onClick={() => extendQuarantine(d.id)}
                            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Timer className="h-3.5 w-3.5" /> Extend
                          </button>
                        )}
                        <button
                          onClick={() => blockPermanently(d.id)}
                          className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:bg-slate-900 dark:hover:bg-red-500/10"
                        >
                          <Ban className="h-3.5 w-3.5" /> Block
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
