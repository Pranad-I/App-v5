'use client';

import { useMemo, useState } from 'react';
import {
  Search, Bell, ChevronDown, Menu, ShieldAlert, AlertTriangle, Info,
  CheckCircle2, XCircle, Clock, Monitor, ChevronRight, CheckCheck,
} from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAppData, type Severity } from '@/lib/store';

const severityMeta: Record<Severity, { icon: React.ElementType; badge: string; dot: string }> = {
  Critical: { icon: ShieldAlert, badge: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/30', dot: '#dc2626' },
  Warning: { icon: AlertTriangle, badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30', dot: '#d97706' },
  Info: { icon: Info, badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/30', dot: '#2563eb' },
};

const statusMeta = {
  Active: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/30',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30',
  Dismissed: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-600',
};

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: number; icon: React.ElementType; accent: string }) {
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

const tabs: Array<{ label: string; value: Severity | 'All' | 'Active' }> = [
  { label: 'All', value: 'All' },
  { label: 'Active', value: 'Active' },
  { label: 'Critical', value: 'Critical' },
  { label: 'Warning', value: 'Warning' },
  { label: 'Info', value: 'Info' },
];

export function AlertsDashboard() {
  const { alerts, setAlertStatus, resolveAllAlerts } = useAppData();
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Severity | 'All' | 'Active'>('All');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      const matchesTab = tab === 'All' || (tab === 'Active' ? a.status === 'Active' : a.severity === tab);
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || a.title.toLowerCase().includes(q) || a.device.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [alerts, tab, query]);

  const counts = useMemo(() => ({
    active: alerts.filter((a) => a.status === 'Active').length,
    critical: alerts.filter((a) => a.severity === 'Critical' && a.status === 'Active').length,
    warning: alerts.filter((a) => a.severity === 'Warning' && a.status === 'Active').length,
    resolvedToday: alerts.filter((a) => a.status === 'Resolved').length,
  }), [alerts]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed((v) => !v)} aria-label="Toggle sidebar" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <Menu className="h-4 w-4 cursor-pointer" />
            </button>
            <h1 className="text-sm font-bold text-slate-700 dark:text-slate-200">Alerts</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search alerts or devices..."
                className="h-8 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-600 outline-none placeholder:text-slate-400 focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <ThemeToggle />
            <div className="relative">
              <Bell className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[7px] font-bold text-white">
                {counts.active}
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
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Active Alerts" value={counts.active} icon={Bell} accent="bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400" />
              <StatCard label="Critical" value={counts.critical} icon={ShieldAlert} accent="bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400" />
              <StatCard label="Warning" value={counts.warning} icon={AlertTriangle} accent="bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" />
              <StatCard label="Resolved" value={counts.resolvedToday} icon={CheckCircle2} accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {tabs.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTab(t.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      tab === t.value
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                onClick={resolveAllAlerts}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Resolve all active
              </button>
            </div>

            <div className="space-y-2">
              {filtered.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                  No alerts match your search or filter.
                </div>
              )}
              {filtered.map((a) => {
                const meta = severityMeta[a.severity];
                const Icon = meta.icon;
                const isOpen = expanded === a.id;
                return (
                  <div key={a.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <button
                      onClick={() => setExpanded(isOpen ? null : a.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.dot}1a` }}>
                        <Icon className="h-4 w-4" style={{ color: meta.dot }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{a.title}</span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badge}`}>{a.severity}</span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusMeta[a.status]}`}>{a.status}</span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                          <Clock className="h-3 w-3" /> {a.timestamp} · {a.device}
                        </p>
                      </div>
                      <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                        <p className="text-xs text-slate-600 dark:text-slate-300">{a.description}</p>
                        {a.status === 'Active' && (
                          <div className="mt-3 flex gap-2">
                            <button
                              onClick={() => setAlertStatus(a.id, 'Resolved')}
                              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Resolved
                            </button>
                            <button
                              onClick={() => setAlertStatus(a.id, 'Dismissed')}
                              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Dismiss
                            </button>
                          </div>
                        )}
                      </div>
                    )}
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
