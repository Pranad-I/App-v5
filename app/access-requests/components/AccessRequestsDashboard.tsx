'use client';

import { useEffect, useState } from 'react';
import {
  Bell, Search, ChevronDown, Menu, CheckCircle2, Ban,
  ShieldAlert, HelpCircle, Monitor, Smartphone, Laptop,
  Tv, Printer, ArrowUpRight, Info,
} from 'lucide-react';
import { supabase, type Device, type AccessLog, type NetworkActivity } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { DeviceOverviewChart } from './DeviceOverviewChart';
import { NetworkActivityChart } from './NetworkActivityChart';
import { ManagedDevicesTable } from './ManagedDevicesTable';

function StatCard({ title, value, subtitle, bg, border, icon: Icon, iconBg }: {
  title: string; value: string | number; subtitle: string;
  bg: string; border: string; icon: React.ElementType; iconBg: string;
}) {
  return (
    <div className={`rounded-[3px] border ${border} ${bg} p-3 flex items-start justify-between min-h-[64px]`}>
      <div className="space-y-0.5">
        <p className="text-[7px] font-light text-[#7b7f86]">{title}</p>
        <p className="text-sm font-bold text-[#4e5358]">{value}</p>
        <p className="text-[7px] font-light text-[#898d9b]">{subtitle}</p>
      </div>
      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${iconBg} shrink-0`}>
        <Icon className="h-4 w-4" />
      </div>
    </div>
  );
}

function DeviceIcon({ type }: { type: string }) {
  const cls = 'h-4 w-4 text-[#6b7280]';
  switch (type) {
    case 'phone': return <Smartphone className={cls} />;
    case 'laptop': return <Laptop className={cls} />;
    case 'tv': return <Tv className={cls} />;
    case 'printer': return <Printer className={cls} />;
    case 'computer': return <Monitor className={cls} />;
    default: return <HelpCircle className={cls} />;
  }
}

function ActionBadge({ action }: { action: string }) {
  const styles: Record<string, string> = {
    Approved: 'bg-[#e0fae7] text-[#75c181] border-[#dbf5e3]',
    Blocked: 'bg-[#fde0e3] text-[#fc757b] border-transparent',
    Quarantined: 'bg-[#fff3e8] text-[#fba26a] border-[#fde8d6]',
    Unknown: 'bg-[#ecedf8] text-[#7d8194] border-[#e9ebf4]',
  };
  return (
    <span className={`inline-flex items-center rounded border px-1 py-px text-[5px] font-light ${styles[action] ?? styles.Unknown}`}>
      {action}
    </span>
  );
}

function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  }).replace(',', '');
}

const quickActions = [
  { title: 'Approve Device', desc: 'Allow full access to\nthe network', Icon: CheckCircle2, bg: 'bg-[#eaf9ee]', iconColor: 'text-[#6cb877]', titleColor: 'text-[#6cb877]' },
  { title: 'Block Device', desc: 'Deny access and\nblock connections', Icon: Ban, bg: 'bg-[#fdebed]', iconColor: 'text-[#f76567]', titleColor: 'text-[#f76567]' },
  { title: 'Quarantine Device', desc: 'Restrict device to\nlimited access', Icon: ShieldAlert, bg: 'bg-[#fdf4e9]', iconColor: 'text-[#fca46c]', titleColor: 'text-[#fca46c]' },
  { title: 'Mark as Unknown', desc: 'Flag device for\nfurther monitoring', Icon: HelpCircle, bg: 'bg-[#f3f0fd]', iconColor: 'text-[#a791f9]', titleColor: 'text-[#a791f9]' },
];

const riskLegend = [
  { label: 'High Risk', color: '#f53b47', count: 4, percent: '15.4%' },
  { label: 'Medium Risk', color: '#f59e0b', count: 6, percent: '23.1%' },
  { label: 'Low Risk', color: '#35c25b', count: 14, percent: '53.8%' },
  { label: 'Unknown', color: '#8b5cf6', count: 2, percent: '7.7%' },
];

export function AccessRequestsDashboard() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [netData, setNetData] = useState<NetworkActivity[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    supabase.from('devices').select('*').order('created_at').then(({ data }) => {
      if (data) setDevices(data as Device[]);
    });
    supabase.from('access_logs').select('*').order('created_at', { ascending: false }).limit(10).then(({ data }) => {
      if (data) setLogs(data as AccessLog[]);
    });
    supabase.from('network_activity').select('*').order('recorded_at').then(({ data }) => {
      if (data) setNetData(data as NetworkActivity[]);
    });
  }, []);

  const approved = devices.filter((d) => d.status === 'Approved').length;
  const blocked = devices.filter((d) => d.status === 'Blocked').length;
  const quarantined = devices.filter((d) => d.status === 'Quarantined').length;
  const unknown = devices.filter((d) => d.status === 'Unknown').length;
  const total = devices.length;

  const topDevices = [...devices].filter((d) => d.data_usage_gb > 0).sort((a, b) => b.data_usage_gb - a.data_usage_gb).slice(0, 5);
  const maxUsage = topDevices[0]?.data_usage_gb || 1;

  return (
    <div className="flex h-screen overflow-hidden bg-[#f0f3f8] dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-[#eef1f8] bg-[#fdfdfe] px-4 py-2 shrink-0 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed((value) => !value)} aria-label="Toggle sidebar" className="text-[#9099aa] hover:text-slate-600 dark:hover:text-slate-200">
              <Menu className="h-3.5 w-3.5 cursor-pointer" />
            </button>
            <h1 className="text-xs font-bold text-[#5e6065] dark:text-slate-200">Access Requests</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <Search className="absolute left-2 h-3 w-3 text-[#adb1c3]" />
              <input placeholder="Search devices..." className="h-[22px] w-[150px] rounded border-2 border-[#f1f3f9] bg-[#f8f9fd] pl-6 pr-2 text-[9px] text-[#adb1c3] placeholder:text-[#adb1c3] outline-none dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <ThemeToggle />
            <div className="relative">
              <Bell className="h-4 w-4 text-[#9099aa]" />
              <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-[#d9253a] text-[5px] font-bold text-white">1</span>
            </div>
            <div className="h-5 w-5 rounded-full bg-[#e2e8f0] flex items-center justify-center">
              <Monitor className="h-3 w-3 text-[#6b7280]" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-light text-[#7e7f85]">Admin</span>
              <ChevronDown className="h-2.5 w-2.5 text-[#9099aa]" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="space-y-3 px-4 py-3">
            {/* Stats */}
            <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
              <StatCard title="Total Devices" value={total || 26} subtitle="connected" bg="bg-[#eef3fd]" border="border-[#e9f0fd]" icon={Monitor} iconBg="bg-[#dce8ff]" />
              <StatCard title="Approved Devices" value={approved || 18} subtitle={`${total > 0 ? ((approved / total) * 100).toFixed(1) : 69.2}%`} bg="bg-[#ecf9ef]" border="border-[#e5f5ec]" icon={CheckCircle2} iconBg="bg-[#d3f5db]" />
              <StatCard title="Blocked Devices" value={blocked || 4} subtitle={`${total > 0 ? ((blocked / total) * 100).toFixed(1) : 15.4}%`} bg="bg-[#fdecee]" border="border-[#fdecee]" icon={Ban} iconBg="bg-[#fdd8db]" />
              <StatCard title="Quarantined Devices" value={quarantined || 2} subtitle={`${total > 0 ? ((quarantined / total) * 100).toFixed(1) : 7.7}%`} bg="bg-[#fdf3e9]" border="border-[#fdf3e9]" icon={ShieldAlert} iconBg="bg-[#fde6cb]" />
              <StatCard title="Unknown Devices" value={unknown || 2} subtitle={`${total > 0 ? ((unknown / total) * 100).toFixed(1) : 7.7}%`} bg="bg-[#f2f0fd]" border="border-[#f2f0fd]" icon={HelpCircle} iconBg="bg-[#e3dff9]" />
              <StatCard title="Total Sessions (Today)" value={42} subtitle="+12% vs yesterday" bg="bg-[#f2f6fd]" border="border-[#ebf1fd]" icon={ArrowUpRight} iconBg="bg-[#dce8ff]" />
            </section>

            {/* Middle: table + charts */}
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
              <ManagedDevicesTable devices={devices} />

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded border border-[#f7f8fc] bg-[#fdfdfd] p-3">
                    <h3 className="mb-2 text-[8px] font-light text-[#7c7e86]">Device Overview</h3>
                    <DeviceOverviewChart approved={approved || 18} blocked={blocked || 4} quarantined={quarantined || 2} unknown={unknown || 2} total={total || 26} />
                  </div>
                  <div className="rounded border-2 border-[#f8f9fc] bg-[#fdfdfd] p-3">
                    <h3 className="mb-3 text-[8px] font-light text-[#82838a]">Risk Level Distribution</h3>
                    <div className="space-y-3">
                      {riskLegend.map((item) => (
                        <div key={item.label} className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="text-[6px] font-light text-[#8d8f99]">{item.label}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[7px] font-medium text-[#808290]">{item.count}</span>
                            <span className="text-[6px] font-light text-[#acb0c3]">({item.percent})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="rounded border-[3px] border-[#fbfbfd] bg-[#fdfdfd] p-3">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-[8px] font-normal text-[#92949b]">Network Activity (Last 24 Hours)</h3>
                    <button className="flex h-5 items-center gap-1 rounded border border-[#f2f4f8] bg-[#fdfdfd] px-2 text-[5px] text-[#93949f]">
                      Last 24 Hours <ChevronDown className="h-2 w-2" />
                    </button>
                  </div>
                  <NetworkActivityChart data={netData} />
                </div>
              </div>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,.75fr)_minmax(0,.9fr)]">
              {/* Recent actions */}
              <div className="rounded bg-[#fdfdfe]">
                <div className="mb-2 flex items-center justify-between px-2">
                  <h3 className="text-[8px] font-normal text-[#898a90]">Recent Access Control Actions</h3>
                  <button className="text-[7px] font-light text-[#90a6fa]">View all logs</button>
                </div>
                <div className="rounded-md border-[7px] border-[#fdfdfd] bg-[#fbfbfd]">
                  <div className="grid grid-cols-[1.5fr_.8fr_.5fr_.9fr_1fr] gap-2 border-b border-[#eef2f7] px-3 py-1.5 text-[6px] font-light text-[#868993]">
                    {['Device', 'Action', 'By', 'Date & Time', 'Details'].map((l) => <div key={l}>{l}</div>)}
                  </div>
                  {logs.map((log, i) => (
                    <div key={log.id} className={`grid grid-cols-[1.5fr_.8fr_.5fr_.9fr_1fr] items-center gap-2 px-3 py-1.5 ${i < logs.length - 1 ? 'border-b border-[#eef2f7]' : ''}`}>
                      <div className="text-[5px] font-light text-[#a0a3ae] truncate">{log.device_name} ({log.device_ip})</div>
                      <div><ActionBadge action={log.action} /></div>
                      <div className="text-[5px] font-light text-[#9798a8]">{log.performed_by}</div>
                      <div className="text-[5px] font-light text-[#989ca7]">{fmtDateTime(log.created_at)}</div>
                      <div className="text-[5px] font-light text-[#989ba9]">{log.details}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Active Devices */}
              <div className="rounded border-[3px] border-[#f4f6fb] bg-[#fdfdfe] p-3">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[8px] font-normal text-[#81838a]">Top Active Devices (Today)</h3>
                  <button className="flex items-center gap-1 text-[6px] font-light text-[#92a9fa]">
                    View all <ArrowUpRight className="h-2.5 w-2.5" />
                  </button>
                </div>
                <div className="space-y-3">
                  {topDevices.map((d) => (
                    <div key={d.id} className="flex items-center gap-2">
                      <DeviceIcon type={d.device_type} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[6px] font-light text-[#8b8d99] truncate">{d.name}</span>
                          <span className="text-[6px] font-light text-[#8a8d99] shrink-0 ml-1">{d.data_usage_gb} GB</span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-[#eef2f7]">
                          <div className="h-full rounded-full bg-[#3b82f6]" style={{ width: `${(d.data_usage_gb / maxUsage) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="rounded bg-[#fefdfd] p-3">
                <h3 className="mb-3 text-[8px] font-normal text-[#7f8187]">Access Control Quick Actions</h3>
                <div className="grid grid-cols-2 gap-2">
                  {quickActions.map((qa) => {
                    const Icon = qa.Icon;
                    return (
                      <button key={qa.title} className={`flex min-h-[52px] items-center gap-2 rounded p-2.5 text-left transition-opacity hover:opacity-80 ${qa.bg}`}>
                        <Icon className={`h-5 w-5 shrink-0 ${qa.iconColor}`} />
                        <div>
                          <div className={`text-[7px] font-normal ${qa.titleColor}`}>{qa.title}</div>
                          <div className="whitespace-pre-line text-[6px] font-light leading-[1.6] text-[#9d99a8]">{qa.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <footer className="flex items-center gap-3 rounded bg-[#f1f5fd] px-3 py-2">
              <Info className="h-3 w-3 text-[#6b8dfa] shrink-0" />
              <p className="text-[7px] font-normal text-[#999eb0]">
                Access requests shows all devices that have requested or been granted access to your network.
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
