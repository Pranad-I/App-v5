'use client';

import { useState } from 'react';
import { Eye, Settings2, Monitor, Smartphone, Laptop, Tv, Printer, HelpCircle, Search, SlidersHorizontal, Download, ChevronRight } from 'lucide-react';
import type { Device } from '@/lib/supabase';

function getStatusStyle(status: string) {
  switch (status) {
    case 'Approved': return 'bg-[#e5faea] text-[#80c08a] border-[#dff6e6]';
    case 'Blocked': return 'bg-[#fee5e7] text-[#fa777c] border-[#fde9ea]';
    case 'Quarantined': return 'bg-[#fef3e3] text-[#faa978] border-[#fef3e7]';
    default: return 'bg-[#ecedf8] text-[#7d8194] border-[#e9ebf4]';
  }
}

function getRiskStyle(risk: string) {
  switch (risk) {
    case 'Low': return 'bg-[#e5f9ea] text-[#89c390] border-[#e0f6e6]';
    case 'Medium': return 'bg-[#fef2e2] text-[#fba775] border-[#fef3e7]';
    case 'High': return 'bg-[#fee5e8] text-[#fa7275] border-[#fde7e9]';
    default: return 'bg-[#ecedf8] text-[#7d8194] border-[#e9ebf4]';
  }
}

function DeviceIcon({ type }: { type: string }) {
  const cls = 'h-3.5 w-3.5 text-[#9699a4] shrink-0';
  switch (type) {
    case 'phone': return <Smartphone className={cls} />;
    case 'laptop': return <Laptop className={cls} />;
    case 'tv': return <Tv className={cls} />;
    case 'printer': return <Printer className={cls} />;
    case 'computer': return <Monitor className={cls} />;
    default: return <HelpCircle className={cls} />;
  }
}

function fmt(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return { date, time };
}

type Props = {
  devices: Device[];
};

const PAGE_SIZE = 8;

export function ManagedDevicesTable({ devices }: Props) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = devices.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.ip_address.includes(search) ||
      d.mac_address.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 rounded-[7px] bg-[#fcfcfd] p-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-[8px] font-normal text-[#78797f]">Managed Devices</h3>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-1.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 text-[#afb4c5]" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search devices..."
              className="h-[18px] w-[90px] rounded border border-[#f2f4f9] bg-[#fdfdfd] pl-5 pr-1.5 text-[6px] text-[#afb4c5] placeholder:text-[#afb4c5] outline-none focus:border-[#c0c8e8]"
            />
          </div>
          <button className="flex h-[18px] items-center gap-1 rounded border border-[#eef1f8] bg-[#f5f7fc] px-2 text-[6px] font-light text-[#878a9a]">
            <SlidersHorizontal className="h-2 w-2" /> Filters
          </button>
          <button className="flex h-[18px] items-center gap-1 rounded border border-[#e1e6f3] bg-[#fffefe] px-2 text-[6px] font-medium text-[#7c7f8d]">
            <Download className="h-2 w-2" /> Export
          </button>
        </div>
      </div>

      <div className="rounded-[6px] bg-[#fcfcfd]">
        <div className="border-b border-[#eef2f7] px-3 py-2">
          <div className="grid grid-cols-[1.4fr_1fr_1.2fr_.75fr_.7fr_.8fr_.8fr_.5fr] gap-2 text-[6px] font-light text-[#888a95]">
            <div>Device Name</div>
            <div>IP Address</div>
            <div>MAC Address</div>
            <div>Status</div>
            <div>Risk Level</div>
            <div>First Seen</div>
            <div>Last Seen</div>
            <div>Actions</div>
          </div>
        </div>

        <div>
          {paged.map((device, i) => {
            const first = fmt(device.first_seen);
            const last = fmt(device.last_seen);
            return (
              <div
                key={device.id}
                className={`grid grid-cols-[1.4fr_1fr_1.2fr_.75fr_.7fr_.8fr_.8fr_.5fr] items-center gap-2 px-3 py-1.5 ${i < paged.length - 1 ? 'border-b border-[#eef2f7]' : ''}`}
              >
                <div className="flex items-center gap-1.5">
                  <DeviceIcon type={device.device_type} />
                  <span className="text-[5px] font-light text-[#9699a4] truncate">{device.name}</span>
                </div>
                <div className="text-[6px] text-[#9a9ca8]">{device.ip_address}</div>
                <div className="text-[6px] text-[#9d9fac] truncate">{device.mac_address}</div>
                <div>
                  <span className={`inline-flex items-center justify-center rounded border px-1 py-px text-[5px] font-light ${getStatusStyle(device.status)}`}>
                    {device.status}
                  </span>
                </div>
                <div>
                  <span className={`inline-flex items-center justify-center rounded border px-1 py-px text-[5px] font-light ${getRiskStyle(device.risk_level)}`}>
                    {device.risk_level}
                  </span>
                </div>
                <div className="space-y-px">
                  <div className="text-[5px] text-[#9899a6]">{first.date}</div>
                  <div className="text-[5px] font-light text-[#a7acba]">{first.time}</div>
                </div>
                <div className="space-y-px">
                  <div className="text-[5px] text-[#90929f]">{last.date}</div>
                  <div className="text-[5px] font-light text-[#a0a3b0]">{last.time}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="h-[7px] w-[7px] text-[#9a9cb0] cursor-pointer hover:text-[#4d8aff]" />
                  <Settings2 className="h-[9px] w-[9px] text-[#9a9cb0] cursor-pointer hover:text-[#4d8aff]" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between px-3 py-2">
          <p className="text-[6px] text-[#a9adbd]">
            Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} devices
          </p>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`flex h-[17px] w-[17px] items-center justify-center rounded text-[7px] font-medium ${
                  page === p
                    ? 'border border-[#2960fc] bg-[#205efe] text-white'
                    : 'border border-[#dde3f5] bg-[#fefefe] text-[#9799a1]'
                }`}
              >
                {p}
              </button>
            ))}
            {totalPages > 3 && (
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="flex h-[17px] w-[17px] items-center justify-center rounded border border-[#dde3f5] bg-[#fefefe]"
              >
                <ChevronRight className="h-2.5 w-2.5 text-[#9799a1]" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

