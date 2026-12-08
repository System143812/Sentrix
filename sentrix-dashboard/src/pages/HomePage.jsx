import {
  Monitor,
  Activity,
  Wifi,
  WifiOff,
  Unplug,
  UserCircle,
  X,
  Filter,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { DeviceTable } from "../components/DeviceTable.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { SearchFilterBar } from "../components/SearchFilterBar.jsx";
import { matchesSearch } from "../shared/utils.js";

const HOME_TIPS = [
  "Use the Broadcast tool to send urgent notifications to students across the lab.",
  "You can target entire groups for remote actions like Shutdown or Restart.",
  "Check the Analytics tab to monitor software usage and identify common assets.",
  "Network Intelligence helps you track real-time and historical domain interactions on any device.",
  "Device peripherals are tracked automatically; check the Logs for security alerts.",
  "Archive devices you no longer use to keep your registered list clean.",
  "The 'Sync' button forces a real-time update of all connected device metrics.",
  "Use 'System Purge' to quickly clear temporary files and speed up lab PCs.",
  "Organize devices by lab room using the Group assignment selector.",
  "Look for the 'Live' indicator to confirm a device is reachable for remote commands.",
];

export function HomePage({
  user,
  dashboardData,
  loading,
  onUpdateGroup,
  groups,
  onArchive,
  canControl = false,
  canManagePeripherals = false,
  refresh,
}) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [tipIndex, setTipIndex] = useState(0);
  const [statusFilters, setStatusFilters] = useState([]);

  const devices = dashboardData.clients || [];
  const onlineCount = dashboardData.online ?? 0;
  const offlineCount = dashboardData.offline ?? 0;
  const missingCount = dashboardData.missingPeripherals || 0;

  useEffect(() => {
    // Initial random start
    setTipIndex(Math.floor(Math.random() * HOME_TIPS.length));

    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % HOME_TIPS.length);
    }, 10000); // Sync with CSS animation duration (10s)

    return () => clearInterval(interval);
  }, []);

  const groupOptions = useMemo(
    () => [
      "all",
      ...new Set(devices.map((device) => device.group || "Unassigned")),
    ],
    [devices],
  );

  const onlineRunningCount = useMemo(
    () =>
      devices.filter(
        (d) =>
          d.status === "online" &&
          (d.agentStatus === "running" ||
            d.details?.agentStatus === "running" ||
            (!d.agentStatus && !d.details?.agentStatus)),
      ).length,
    [devices],
  );

  const onlineOfflineAgentCount = useMemo(
    () =>
      devices.filter(
        (d) =>
          d.status === "online" &&
          (d.agentStatus === "offline" || d.details?.agentStatus === "offline"),
      ).length,
    [devices],
  );

  const statusOptions = useMemo(
    () => [
      {
        value: "online",
        label: `Online Devices (${onlineCount})`,
        icon: Wifi,
        iconClassName: "text-emerald-600",
        children: [
          {
            value: "online_running",
            label: `Online Devices with Running Agents (${onlineRunningCount})`,
            icon: Activity,
            iconClassName: "text-emerald-500",
          },
          {
            value: "online_offline_agent",
            label: `Online Devices with Offline Agents (${onlineOfflineAgentCount})`,
            icon: Activity,
            iconClassName: "text-rose-500",
          },
        ],
      },
      {
        value: "offline",
        label: `Offline Devices (${offlineCount})`,
        icon: WifiOff,
        iconClassName: "text-rose-600",
      },
      {
        value: "missingPeripherals",
        label: `Missing Peripherals (${missingCount})`,
        icon: Unplug,
        iconClassName: "text-amber-600",
      },
    ],
    [
      onlineCount,
      offlineCount,
      missingCount,
      onlineRunningCount,
      onlineOfflineAgentCount,
    ],
  );

  const filteredDevices = useMemo(
    () =>
      devices.filter((device) => {
        const groupMatch =
          selectedGroup === "all" ||
          (device.group || "Unassigned") === selectedGroup;

        const statusMatch =
          statusFilters.length === 0 ||
          statusFilters.some((filterKey) => {
            if (filterKey === "online") return device.status === "online";
            if (filterKey === "online_running") {
              const agentSt = device.agentStatus || device.details?.agentStatus;
              return (
                device.status === "online" &&
                (agentSt === "running" || !agentSt)
              );
            }
            if (filterKey === "online_offline_agent") {
              const agentSt = device.agentStatus || device.details?.agentStatus;
              return device.status === "online" && agentSt === "offline";
            }
            if (filterKey === "offline") return device.status === "offline";
            if (filterKey === "missingPeripherals") {
              return (
                (device.missingPeripherals || 0) > 0 ||
                (device.details?.missingPeripherals || 0) > 0
              );
            }
            return false;
          });

        return (
          groupMatch &&
          statusMatch &&
          matchesSearch(device, query, [
            "hostname",
            "os",
            "ip",
            "mac",
            "group",
            "status",
          ])
        );
      }),
    [devices, query, selectedGroup, statusFilters],
  );

  return (
    <div className="page-reveal space-y-4">
      <PageHeader
        title={`Welcome back, ${user?.email?.split("@")[0] || "Admin"}!`}
        subtitle={
          <div className="min-h-[1.5rem]">
            <p className="animate-tip-cycle" key={tipIndex}>
              <span className="font-bold mr-2">Tip:</span>
              {HOME_TIPS[tipIndex]}
            </p>
          </div>
        }
        backgroundImage="/home_header.jpg"
      />

      <div className="min-w-0">
        <div className="mb-3 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Registered devices</h2>
            <p className="text-sm text-slate-500">
              Expand a device row to review specs, peripherals, and current
              metrics.
            </p>
          </div>
        </div>

        <SearchFilterBar
          className="mb-4"
          count={filteredDevices.length}
          filters={[
            {
              id: "group",
              label: "Group",
              value: selectedGroup,
              onChange: setSelectedGroup,
              icon: Filter,
              options: groupOptions.map((group) => ({
                value: group,
                label: group === "all" ? "All groups" : group,
              })),
            },
            {
              id: "status",
              label: "Filters",
              placeholder: "Filter Status",
              value: statusFilters,
              onChange: setStatusFilters,
              icon: Filter,
              multiple: true,
              isPopup: true,
              options: statusOptions,
            },
          ]}
          onQueryChange={setQuery}
          placeholder="Search devices by name, IP, MAC, group, or status"
          query={query}
        />

        <DeviceTable
          devices={filteredDevices}
          loading={loading}
          onUpdateGroup={onUpdateGroup}
          groups={groups}
          onArchive={onArchive}
          canControl={canControl}
          canManagePeripherals={canManagePeripherals}
          refresh={refresh}
        />
      </div>
    </div>
  );
}
