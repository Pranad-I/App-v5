'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type DeviceType = 'phone' | 'laptop' | 'computer' | 'tv' | 'printer' | 'other';
export type DeviceStatus = 'Approved' | 'Blocked' | 'Quarantined' | 'Unknown';
export type RiskLevel = 'Low' | 'Medium' | 'High';

export type Device = {
  id: string;
  name: string;
  type: DeviceType;
  ipAddress: string;
  macAddress: string;
  status: DeviceStatus;
  risk: RiskLevel;
  dataUsageGb: number;
  lastSeen: string;
};

export type Severity = 'Critical' | 'Warning' | 'Info';
export type AlertStatus = 'Active' | 'Resolved' | 'Dismissed';

export type SecurityAlert = {
  id: string;
  title: string;
  description: string;
  device: string;
  severity: Severity;
  status: AlertStatus;
  timestamp: string;
};

export type QuarantinedDevice = {
  id: string;
  name: string;
  type: DeviceType;
  ipAddress: string;
  reason: string;
  quarantinedAt: string;
  autoReleaseIn: string | null;
};

export type LogEntry = {
  id: string;
  device: string;
  ipAddress: string;
  action: DeviceStatus;
  performedBy: string;
  details: string;
  timestamp: string;
};

const seedDevices: Device[] = [
  { id: 'd1', name: "Sarah's iPhone 15", type: 'phone', ipAddress: '192.168.1.24', macAddress: '3C:22:FB:A1:9E:04', status: 'Approved', risk: 'Low', dataUsageGb: 4.2, lastSeen: '2 min ago' },
  { id: 'd2', name: 'Living Room TV', type: 'tv', ipAddress: '192.168.1.31', macAddress: 'A4:5E:60:1B:77:2C', status: 'Approved', risk: 'Low', dataUsageGb: 18.7, lastSeen: '10 min ago' },
  { id: 'd3', name: 'MacBook Pro (Office)', type: 'laptop', ipAddress: '192.168.1.12', macAddress: '88:66:5A:2D:0E:91', status: 'Approved', risk: 'Low', dataUsageGb: 9.4, lastSeen: 'Just now' },
  { id: 'd4', name: 'Unknown Device (HP-Print)', type: 'printer', ipAddress: '192.168.1.55', macAddress: '00:1B:44:11:3A:B7', status: 'Unknown', risk: 'Medium', dataUsageGb: 0.1, lastSeen: '1 hr ago' },
  { id: 'd5', name: 'Guest Laptop', type: 'laptop', ipAddress: '192.168.1.87', macAddress: '2C:33:7A:9F:00:12', status: 'Quarantined', risk: 'High', dataUsageGb: 1.3, lastSeen: '34 min ago' },
  { id: 'd6', name: 'Desktop PC (Basement)', type: 'computer', ipAddress: '192.168.1.19', macAddress: 'F0:9F:C2:88:41:6D', status: 'Approved', risk: 'Low', dataUsageGb: 22.1, lastSeen: '5 min ago' },
  { id: 'd7', name: 'Unregistered IoT Sensor', type: 'other', ipAddress: '192.168.1.102', macAddress: '5C:F9:38:AA:12:E0', status: 'Blocked', risk: 'High', dataUsageGb: 0.02, lastSeen: '2 hrs ago' },
  { id: 'd8', name: "Jordan's Pixel 8", type: 'phone', ipAddress: '192.168.1.44', macAddress: 'D8:BB:2C:66:90:33', status: 'Approved', risk: 'Low', dataUsageGb: 3.1, lastSeen: '20 min ago' },
];

const seedAlerts: SecurityAlert[] = [
  { id: 'a1', title: 'Repeated failed login attempts', description: 'Five failed admin login attempts detected from an unrecognized IP within 2 minutes.', device: '203.0.113.44 (external)', severity: 'Critical', status: 'Active', timestamp: '2 min ago' },
  { id: 'a2', title: 'Unrecognized device joined network', description: 'A new device connected without prior approval and is generating unusual outbound traffic.', device: 'Unregistered IoT Sensor', severity: 'Warning', status: 'Active', timestamp: '18 min ago' },
  { id: 'a3', title: 'Port scan detected', description: 'Sequential connection attempts across multiple ports were detected from a device on the guest network.', device: 'Guest Laptop', severity: 'Critical', status: 'Active', timestamp: '34 min ago' },
  { id: 'a4', title: 'Firmware update available', description: 'A security patch is available for the main router controller.', device: 'Pi 5 (Controller)', severity: 'Info', status: 'Active', timestamp: '1 hr ago' },
  { id: 'a5', title: 'Unusual data usage spike', description: 'Data usage on this device is 6x its daily average, which may indicate compromise.', device: 'Desktop PC (Basement)', severity: 'Warning', status: 'Resolved', timestamp: '3 hrs ago' },
  { id: 'a6', title: 'Device left approved network segment', description: 'A previously approved device attempted to access a restricted subnet.', device: "Jordan's Pixel 8", severity: 'Warning', status: 'Dismissed', timestamp: '6 hrs ago' },
  { id: 'a7', title: 'Scheduled scan completed', description: 'The nightly vulnerability scan completed with no critical findings.', device: 'System', severity: 'Info', status: 'Resolved', timestamp: 'Yesterday' },
];

const seedQuarantine: QuarantinedDevice[] = [
  { id: 'q1', name: 'Guest Laptop', type: 'laptop', ipAddress: '192.168.1.87', reason: 'Port scan activity detected across multiple network segments.', quarantinedAt: '34 min ago', autoReleaseIn: '5h 26m' },
  { id: 'q2', name: 'Unregistered IoT Sensor', type: 'other', ipAddress: '192.168.1.102', reason: 'Device signature does not match any known manufacturer profile.', quarantinedAt: '2 hrs ago', autoReleaseIn: null },
  { id: 'q3', name: 'Unknown Device (HP-Print)', type: 'printer', ipAddress: '192.168.1.55', reason: 'Repeated connection attempts to an unapproved external host.', quarantinedAt: '3 hrs ago', autoReleaseIn: '2h 12m' },
];

const seedLogs: LogEntry[] = [
  { id: 'l1', device: "Sarah's iPhone 15", ipAddress: '192.168.1.24', action: 'Approved', performedBy: 'Admin', details: 'Manually approved after identity verification.', timestamp: '12/07/2026 09:41 AM' },
  { id: 'l2', device: 'Guest Laptop', ipAddress: '192.168.1.87', action: 'Quarantined', performedBy: 'System', details: 'Automated quarantine triggered by port scan detection.', timestamp: '12/07/2026 09:12 AM' },
  { id: 'l3', device: 'Unregistered IoT Sensor', ipAddress: '192.168.1.102', action: 'Blocked', performedBy: 'Admin', details: 'Blocked after failing device fingerprint check.', timestamp: '12/07/2026 08:55 AM' },
  { id: 'l4', device: 'Unknown Device (HP-Print)', ipAddress: '192.168.1.55', action: 'Unknown', performedBy: 'System', details: 'Device joined network; awaiting classification.', timestamp: '12/07/2026 08:20 AM' },
  { id: 'l5', device: 'Desktop PC (Basement)', ipAddress: '192.168.1.19', action: 'Approved', performedBy: 'Admin', details: 'Re-approved after firmware update verification.', timestamp: '11/07/2026 07:48 PM' },
];

function timestampNow() {
  return new Date().toLocaleString('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

type AppDataContextValue = {
  devices: Device[];
  alerts: SecurityAlert[];
  quarantine: QuarantinedDevice[];
  logs: LogEntry[];
  updateDeviceStatus: (id: string, status: DeviceStatus, by?: string) => void;
  addDevice: (device: Omit<Device, 'id' | 'lastSeen'>) => void;
  removeDevice: (id: string) => void;
  setAlertStatus: (id: string, status: AlertStatus) => void;
  resolveAllAlerts: () => void;
  releaseFromQuarantine: (id: string) => void;
  blockPermanently: (id: string) => void;
  extendQuarantine: (id: string) => void;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [devices, setDevices] = useState<Device[]>(seedDevices);
  const [alerts, setAlerts] = useState<SecurityAlert[]>(seedAlerts);
  const [quarantine, setQuarantine] = useState<QuarantinedDevice[]>(seedQuarantine);
  const [logs, setLogs] = useState<LogEntry[]>(seedLogs);

  function logAction(device: string, ipAddress: string, action: DeviceStatus, details: string, performedBy = 'Admin') {
    setLogs((prev) => [
      { id: `l${Date.now()}`, device, ipAddress, action, performedBy, details, timestamp: timestampNow() },
      ...prev,
    ]);
  }

  function updateDeviceStatus(id: string, status: DeviceStatus, by = 'Admin') {
    setDevices((prev) => prev.map((d) => {
      if (d.id !== id) return d;
      logAction(d.name, d.ipAddress, status, `Status changed to ${status} by ${by}.`, by);
      return { ...d, status };
    }));

    if (status === 'Quarantined') {
      setDevices((prev) => {
        const target = prev.find((d) => d.id === id);
        if (target) {
          setQuarantine((q) => [
            { id: `q${Date.now()}`, name: target.name, type: target.type, ipAddress: target.ipAddress, reason: 'Manually quarantined from the Devices page.', quarantinedAt: 'Just now', autoReleaseIn: null },
            ...q,
          ]);
        }
        return prev;
      });
    }
  }

  function addDevice(device: Omit<Device, 'id' | 'lastSeen'>) {
    const newDevice: Device = { ...device, id: `d${Date.now()}`, lastSeen: 'Just now' };
    setDevices((prev) => [newDevice, ...prev]);
    logAction(newDevice.name, newDevice.ipAddress, 'Unknown', 'New device detected on the network.', 'System');
  }

  function removeDevice(id: string) {
    setDevices((prev) => {
      const target = prev.find((d) => d.id === id);
      if (target) logAction(target.name, target.ipAddress, 'Blocked', 'Device removed from managed device list.', 'Admin');
      return prev.filter((d) => d.id !== id);
    });
  }

  function setAlertStatus(id: string, status: AlertStatus) {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  function resolveAllAlerts() {
    setAlerts((prev) => prev.map((a) => (a.status === 'Active' ? { ...a, status: 'Resolved' } : a)));
  }

  function releaseFromQuarantine(id: string) {
    setQuarantine((prev) => {
      const target = prev.find((d) => d.id === id);
      if (target) {
        logAction(target.name, target.ipAddress, 'Approved', 'Released from quarantine back onto the network.', 'Admin');
        setDevices((ds) => ds.map((d) => (d.name === target.name ? { ...d, status: 'Approved' } : d)));
      }
      return prev.filter((d) => d.id !== id);
    });
  }

  function blockPermanently(id: string) {
    setQuarantine((prev) => {
      const target = prev.find((d) => d.id === id);
      if (target) {
        logAction(target.name, target.ipAddress, 'Blocked', 'Permanently blocked from quarantine.', 'Admin');
        setDevices((ds) => ds.map((d) => (d.name === target.name ? { ...d, status: 'Blocked' } : d)));
      }
      return prev.filter((d) => d.id !== id);
    });
  }

  function extendQuarantine(id: string) {
    setQuarantine((prev) => prev.map((d) => (d.id === id ? { ...d, autoReleaseIn: '6h 0m' } : d)));
  }

  const value = useMemo<AppDataContextValue>(() => ({
    devices, alerts, quarantine, logs,
    updateDeviceStatus, addDevice, removeDevice,
    setAlertStatus, resolveAllAlerts,
    releaseFromQuarantine, blockPermanently, extendQuarantine,
  }), [devices, alerts, quarantine, logs]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within an AppDataProvider');
  return ctx;
}
