'use client';

import { useMemo, useState } from 'react';
import {
  Search, Bell, ChevronDown, Menu, Monitor, Download, CheckCircle2,
  Ban, ShieldAlert, HelpCircle, Filter,
} from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAppData, type DeviceStatus, type LogEntry } from '@/lib/store';

const actionMeta: Record<DeviceStatus, { badge: string; icon: React.ElementType }> = {
  Approved: { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30', icon: CheckCircle2 },
  Blocked: { badge: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/30', icon: Ban },
  Quarantined: { badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30', icon: ShieldAlert },
  Unknown: { badge: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600', icon: HelpCircle },
};

const filterTabs: Array<{ label: string; value: DeviceStatus | 'All' }> = [
  { label: 'All', value: 'All' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Blocked', value: 'Blocked' },
  { label: 'Quarantined', value: 'Quarantined' },
  { label: 'Unknown', value: 'Unknown' },
];

function exportToCsv(rows: LogEntry[]) {
  const header = ['Device', 'IP Address', 'Action', 'Performed By', 'Details', 'Timestamp'];
  const lines = rows.map((r) => [r.device, r.ipAddress, r.action, r.performedBy, r.details, r.timestamp]
    .map((v) => `"${v.replace(/"/g, '""')}"`).join(','));
  const csv = [header.join(','), ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `activity-log-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ActivityLogDashboard() {
  const { logs } = useAppData();
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DeviceStatus | 'All'>('All');

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      const matchesFilter = filter === 'All' || l.action === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q
        || l.device.toLowerCase().includes(q)
        || l.ipAddress.includes(q)
        || l.details.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [logs, query, filter]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed((v) => !v)} aria-label="Toggle sidebar" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <Menu className="h-4 w-4 cursor-pointer" />
            </button>
            <h1 className="text-sm font-bold text-slate-700 dark:text-slate-200">Activity Log</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search logs..."
                className="h-8 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-600 outline-none placeholder:text-slate-400 focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <ThemeToggle />
            <Bell className="h-5 w-5 text-slate-500 dark:text-slate-400" />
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <Filter className="mr-1 h-3.5 w-3.5 text-slate-400" />
                {filterTabs.map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => setFilter(tab.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      filter === tab.value
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => exportToCsv(filtered)}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="grid grid-cols-[1.4fr_0.9fr_0.9fr_0.7fr_1.6fr_1.1fr] gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <span>Device</span>
                <span>IP Address</span>
                <span>Action</span>
                <span>By</span>
                <span>Details</span>
                <span>Date &amp; Time</span>
              </div>
              {filtered.length === 0 && (
                <div className="px-4 py-10 text-center text-xs text-slate-400">
                  No log entries match your search or filter.
                </div>
              )}
              {filtered.map((l) => {
                const meta = actionMeta[l.action];
                const Icon = meta.icon;
                return (
                  <div key={l.id} className="grid grid-cols-[1.4fr_0.9fr_0.9fr_0.7fr_1.6fr_1.1fr] items-center gap-2 border-b border-slate-50 px-4 py-2.5 text-xs last:border-b-0 hover:bg-slate-50/60 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                    <span className="truncate font-medium text-slate-700 dark:text-slate-200">{l.device}</span>
                    <span className="text-slate-500 dark:text-slate-400">{l.ipAddress}</span>
                    <span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badge}`}>
                        <Icon className="h-3 w-3" /> {l.action}
                      </span>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{l.performedBy}</span>
                    <span className="truncate text-slate-500 dark:text-slate-400">{l.details}</span>
                    <span className="text-slate-400">{l.timestamp}</span>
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
