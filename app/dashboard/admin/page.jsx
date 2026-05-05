"use client";
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { List, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Nav from '@/lib/components/Nav';

export default function AdminDashboard() {
  const router = useRouter();
  const intervalRef = useRef(null);
  const [user, setUser] = useState(null);
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [assignModal, setAssignModal] = useState({ open: false, leadId: null });
  const [selectedAgent, setSelectedAgent] = useState('');

  const fetchLeads = async () => {
    const r = await fetch('/api/leads');
    const d = await r.json();
    if (d.leads) setLeads(d.leads);
  };

  const fetchAgents = async () => {
    const r = await fetch('/api/users?role=agent');
    const d = await r.json();
    if (d.users) setAgents(d.users);
  };

  const fetchAnalytics = async () => {
    const r = await fetch('/api/analytics');
    const d = await r.json();
    if (r.ok) setAnalytics(d);
  };

  const handleAssign = async () => {
    if (!selectedAgent) return;
    const r = await fetch(`/api/leads/${assignModal.leadId}/assign`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentId: selectedAgent }),
    });
    if (r.ok) {
      fetchLeads();
      fetchAnalytics();
      setAssignModal({ open: false, leadId: null });
      setSelectedAgent('');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete lead?')) return;
    const r = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    if (r.ok) {
      fetchLeads();
      fetchAnalytics();
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const authRes = await fetch('/api/auth/me');
        if (!authRes.ok) throw new Error('Not authenticated');
        const authData = await authRes.json();
        setUser(authData.user);
      } catch (error) {
        router.push('/login');
      }
    };

    fetchUser();
    fetchLeads();
    fetchAgents();
    fetchAnalytics();

    intervalRef.current = setInterval(() => {
      fetchLeads();
      fetchAnalytics();
    }, 10000);

    return () => clearInterval(intervalRef.current);
  }, [router]);

  const filteredLeads = leads.filter((lead) => {
    if (filters.status && lead.status !== filters.status) return false;
    if (filters.priority && lead.score !== filters.priority) return false;
    if (filters.search && !lead.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: leads.length,
    high: leads.filter((l) => l.score === 'High').length,
    newToday: leads.filter((l) => new Date(l.createdAt).toDateString() === new Date().toDateString()).length,
    closed: leads.filter((l) => l.status === 'Closed').length,
  };

  const statusChartData = analytics ? Object.entries(analytics.byStatus).map(([name, value]) => ({ name, value })) : [];
  const priorityChartData = analytics ? Object.entries(analytics.byPriority).map(([name, value]) => ({ name, value })) : [];
  const PRIORITY_COLORS = { High: '#EF4444', Medium: '#F97316', Low: '#22C55E' };

  return (
    <div className="min-h-screen bg-gray-100">
      <Nav role="admin" />

      <main className="p-8">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Admin Dashboard</h1>
          <button
            onClick={async () => {
              const res = await fetch('/api/leads/export');
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'leads.csv';
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="px-6 py-3 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 transition-transform transform hover:scale-105"
          >
            Export CSV
          </button>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={<List size={28} />} title="Total Leads" value={stats.total} color="blue" />
          <StatCard icon={<AlertTriangle size={28} />} title="High Priority" value={stats.high} color="red" />
          <StatCard icon={<Clock size={28} />} title="New Today" value={stats.newToday} color="yellow" />
          <StatCard icon={<CheckCircle size={28} />} title="Closed" value={stats.closed} color="green" />
        </div>

        {/* Analytics and Agent Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Lead Status Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusChartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Lead Priority</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={priorityChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {priorityChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Agent Performance</h2>
            <ul className="space-y-3">
              {analytics?.agentPerformance?.map((agent, index) => (
                <li key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 font-medium">{agent.agentName}</span>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-gray-800">Closed: {agent.closed}</span>
                    <span className="font-semibold text-gray-800">In Progress: {agent.inProgress}</span>
                    <span className="font-semibold text-gray-800">Total: {agent.total}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-lg mb-8 flex items-center gap-6">
          <input
            type="text"
            placeholder="Search by name..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="px-4 py-3 border rounded-lg w-full focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="In Progress">In Progress</option>
            <option value="Closed">Closed</option>
            <option value="Lost">Lost</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Leads Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-6 py-4 text-gray-600">Name</th>
                <th className="px-6 py-4 text-gray-600">Phone</th>
                <th className="px-6 py-4 text-gray-600">Property</th>
                <th className="px-6 py-4 text-gray-600">Budget</th>
                <th className="px-6 py-4 text-gray-600">Status</th>
                <th className="px-6 py-4 text-gray-600">Priority</th>
                <th className="px-6 py-4 text-gray-600">Assigned To</th>
                <th className="px-6 py-4 text-gray-600">Follow-up</th>
                <th className="px-6 py-4 text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead._id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4">{lead.name}</td>
                  <td className="px-6 py-4">{lead.phone}</td>
                  <td className="px-6 py-4">{lead.propertyInterest}</td>
                  <td className="px-6 py-4">{lead.budget}M</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        lead.status === 'New'
                          ? 'bg-blue-100 text-blue-800'
                          : lead.status === 'Contacted'
                          ? 'bg-yellow-100 text-yellow-800'
                          : lead.status === 'In Progress'
                          ? 'bg-purple-100 text-purple-800'
                          : lead.status === 'Closed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        lead.score === 'High'
                          ? 'bg-red-100 text-red-800'
                          : lead.score === 'Medium'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {lead.score}
                    </span>
                  </td>
                  <td className="px-6 py-4">{lead.assignedTo?.name || '-'}</td>
                  <td className="px-6 py-4">
                    {lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 flex gap-3">
                    <button
                      onClick={() => setAssignModal({ open: true, leadId: lead._id })}
                      className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Assign
                    </button>
                    <a
                      href={`https://wa.me/92${lead.phone.replace(/\D/g, '').slice(-10)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      WhatsApp
                    </a>
                    <button
                      onClick={() => handleDelete(lead._id)}
                      className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Assign Modal */}
      {assignModal.open && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Assign Lead</h2>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg mb-6 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Agent</option>
              {agents.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
            </select>
            <div className="flex gap-4">
              <button
                onClick={handleAssign}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Assign
              </button>
              <button
                onClick={() => setAssignModal({ open: false, leadId: null })}
                className="flex-1 px-6 py-3 bg-gray-400 text-white rounded-lg hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, title, value, color }) {
  const colors = {
    blue: 'bg-blue-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg flex items-center space-x-6">
      <div className={`p-4 rounded-full text-white ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-gray-600 text-lg">{title}</p>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}
