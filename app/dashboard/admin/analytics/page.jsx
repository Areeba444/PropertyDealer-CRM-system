"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/analytics").then(r => r.json()).then(setData);
  }, []);

  if (!data) return <div className="p-8 text-gray-400">Loading...</div>;

  const { totalLeads, byStatus, byPriority, agentPerformance } = data;

  const Bar = ({ label, value, max, color }) => (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">{value}</span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`}
          style={{ width: max ? `${(value / max) * 100}%` : "0%" }} />
      </div>
    </div>
  );

  const statusMax = Math.max(...Object.values(byStatus), 1);
  const priorityMax = Math.max(...Object.values(byPriority), 1);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard/admin" className="text-blue-600 hover:underline text-sm">← Dashboard</Link>
        <h1 className="text-xl font-bold text-gray-800">Analytics</h1>
      </header>

      <main className="px-6 py-6 max-w-5xl mx-auto">
        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Leads", value: totalLeads, color: "bg-blue-500" },
            { label: "Closed", value: byStatus.Closed, color: "bg-green-500" },
            { label: "High Priority", value: byPriority.High, color: "bg-red-500" },
            { label: "Agents", value: agentPerformance.length, color: "bg-purple-500" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
              <div className={`${s.color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl font-bold`}>{s.value}</div>
              <span className="text-gray-600 text-sm font-medium">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Status Distribution */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Leads by Status</h3>
            {Object.entries(byStatus).map(([k, v]) => (
              <Bar key={k} label={k} value={v} max={statusMax}
                color={k==="Closed"?"bg-green-500":k==="New"?"bg-blue-500":k==="Contacted"?"bg-yellow-500":k==="In Progress"?"bg-purple-500":"bg-red-500"} />
            ))}
          </div>

          {/* Priority Distribution */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Leads by Priority</h3>
            {Object.entries(byPriority).map(([k, v]) => (
              <Bar key={k} label={k} value={v} max={priorityMax}
                color={k==="High"?"bg-red-500":k==="Medium"?"bg-orange-500":"bg-green-500"} />
            ))}
          </div>
        </div>

        {/* Agent Performance */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Agent Performance</h3>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                {["Agent","Total Leads","Closed","In Progress","Conversion %"].map(h => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {agentPerformance.map(a => (
                <tr key={a.agentName}>
                  <td className="px-4 py-3 font-medium text-gray-800">{a.agentName}</td>
                  <td className="px-4 py-3 text-gray-600">{a.total}</td>
                  <td className="px-4 py-3 text-green-600 font-medium">{a.closed}</td>
                  <td className="px-4 py-3 text-purple-600">{a.inProgress}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{a.total ? Math.round((a.closed / a.total) * 100) : 0}%</span>
                  </td>
                </tr>
              ))}
              {agentPerformance.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No agent data yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}