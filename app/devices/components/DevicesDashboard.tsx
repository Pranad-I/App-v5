'use client';

import { useMemo, useState } from 'react';
import {
  Search, Bell, ChevronDown, Menu, Plus, X, Monitor, Smartphone,
  Laptop, Tv, Printer, HelpCircle, CheckCircle2, Ban, ShieldAlert,
  MoreHorizontal, Trash2,
} from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAppData, type DeviceType, type DeviceStatus } from '@/lib/store';

const deviceIcon: Record<DeviceType, React.ElementType> = {
  phone: Smartphone, laptop: Laptop, computer: Monitor, tv: Tv, printer: Printer, other: HelpCircle,
};

const statusStyles: Record<DeviceStatus, string> = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30',
  Blocked: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/30',
  Quarantined: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30',
  Unknown: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600',
};

const riskStyles: Record<string, string> = {
  Low: 'text-emerald-600 dark:text-emerald-400',
  Medium: 'text-amber-600 dark:text-amber-400',
  High: 'text-red-600 dark:text-red-400',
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

const filterTabs: Array<{ label: string; value: DeviceStatus | 'All' }> = [
  { label: 'All', value: 'All' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Blocked', value: 'Blocked' },
  { label: 'Quarantined', value: 'Quarantined' },
  { label: 'Unknown', value: 'Unknown' },
];

export function DevicesDashboard() {
  const { devices, updateDeviceStatus, addDevice, removeDevice } = useAppData();
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DeviceStatus | 'All'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const [newDevice, setNewDevice] = useState({ name: '', type: 'other' as DeviceType, ipAddress: '', macAddress: '' });

  const filtered = useMemo(() => {
    return devices.filter((d) => {
      const matchesFilter = filter === 'All' || d.status === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q
        || d.name.toLowerCase().includes(q)
        || d.ipAddress.includes(q)
        || d.macAddress.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [devices, filter, query]);

  const counts = useMemo(() => ({
    total: devices.length,
    approved: devices.filter((d) => d.status === 'Approved').length,
    blocked: devices.filter((d) => d.status === 'Blocked').length,
    quarantined: devices.filter((d) => d.status === 'Quarantined').length,
  }), [devices]);

  function handleAddDevice() {
    if (!newDevice.name.trim() || !newDevice.ipAddress.trim()) return;
    addDevice({
      name: newDevice.name.trim(),
      type: newDevice.type,
      ipAddress: newDevice.ipAddress.trim(),
      macAddress: newDevice.macAddress.trim() || '00:00:00:00:00:00',
      status: 'Unknown',
      risk: 'Medium',
      dataUsageGb: 0,
    });
    setNewDevice({ name: '', type: 'other', ipAddress: '', macAddress: '' });
    setShowAddModal(false);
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
            <h1 className="text-sm font-bold text-slate-700 dark:text-slate-200">Devices</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search devices, IP, or MAC..."
                className="h-8 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-600 outline-none placeholder:text-slate-400 focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <ThemeToggle />
            <div className="relative">
              <Bell className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[7px] font-bold text-white">
                {counts.quarantined}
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
              <StatCard label="Total Devices" value={counts.total} icon={Monitor} accent="bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" />
              <StatCard label="Approved" value={counts.approved} icon={CheckCircle2} accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" />
              <StatCard label="Blocked" value={counts.blocked} icon={Ban} accent="bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400" />
              <StatCard label="Quarantined" value={counts.quarantined} icon={ShieldAlert} accent="bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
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
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" /> Add Device
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="grid grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_0.8fr_0.6fr] gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <span>Device</span>
                <span>IP Address</span>
                <span>MAC Address</span>
                <span>Status</span>
                <span>Risk</span>
                <span>Last Seen</span>
                <span className="text-right">Actions</span>
              </div>
              {filtered.length === 0 && (
                <div className="px-4 py-10 text-center text-xs text-slate-400">
                  No devices match your search or filter.
                </div>
              )}
              {filtered.map((d) => {
                const Icon = deviceIcon[d.type];
                return (
                  <div key={d.id} className="grid grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_0.8fr_0.6fr] items-center gap-2 border-b border-slate-50 px-4 py-2.5 text-xs last:border-b-0 hover:bg-slate-50/60 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                        <Icon className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                      </div>
                      <span className="truncate font-medium text-slate-700 dark:text-slate-200">{d.name}</span>
                    </div>
                    <span className="text-slate-500 dark:text-slate-400">{d.ipAddress}</span>
                    <span className="truncate text-slate-500 dark:text-slate-400">{d.macAddress}</span>
                    <span>
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusStyles[d.status]}`}>
                        {d.status}
                      </span>
                    </span>
                    <span className={`font-medium ${riskStyles[d.risk]}`}>{d.risk}</span>
                    <span className="text-slate-400">{d.lastSeen}</span>
                    <span className="relative flex justify-end">
                      <button
                        onClick={() => setMenuOpenFor(menuOpenFor === d.id ? null : d.id)}
                        className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {menuOpenFor === d.id && (
                        <div className="absolute right-0 top-7 z-10 w-40 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
                          <button onClick={() => { updateDeviceStatus(d.id, 'Approved'); setMenuOpenFor(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Approve
                          </button>
                          <button onClick={() => { updateDeviceStatus(d.id, 'Quarantined'); setMenuOpenFor(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700">
                            <ShieldAlert className="h-3.5 w-3.5 text-amber-500" /> Quarantine
                          </button>
                          <button onClick={() => { updateDeviceStatus(d.id, 'Blocked'); setMenuOpenFor(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700">
                            <Ban className="h-3.5 w-3.5 text-red-500" /> Block
                          </button>
                          <button onClick={() => { removeDevice(d.id); setMenuOpenFor(null); }} className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-500/10">
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/40 px-4" onClick={() => setShowAddModal(false)}>
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Add Device</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Device Name</label>
                <input
                  value={newDevice.name}
                  onChange={(e) => setNewDevice((v) => ({ ...v, name: e.target.value }))}
                  placeholder="e.g. Kitchen Echo Dot"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Device Type</label>
                <select
                  value={newDevice.type}
                  onChange={(e) => setNewDevice((v) => ({ ...v, type: e.target.value as DeviceType }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <option value="phone">Phone</option>
                  <option value="laptop">Laptop</option>
                  <option value="computer">Computer</option>
                  <option value="tv">TV</option>
                  <option value="printer">Printer</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">IP Address</label>
                <input
                  value={newDevice.ipAddress}
                  onChange={(e) => setNewDevice((v) => ({ ...v, ipAddress: e.target.value }))}
                  placeholder="192.168.1.x"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">MAC Address (optional)</label>
                <input
                  value={newDevice.macAddress}
                  onChange={(e) => setNewDevice((v) => ({ ...v, macAddress: e.target.value }))}
                  placeholder="00:00:00:00:00:00"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={() => setShowAddModal(false)} className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                Cancel
              </button>
              <button onClick={handleAddDevice} className="flex-1 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                Add Device
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
