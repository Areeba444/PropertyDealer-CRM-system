'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Phone, Calendar, Edit, AlertTriangle, Clock } from 'lucide-react';
import Nav from '@/lib/components/Nav';

export default function AgentDashboard() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [user, setUser] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const intervalRef = useRef(null);

  const updateLead = async (leadId, updates) => {
    const r = await fetch(`/api/leads/${leadId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (r.ok) {
      const leadsRes = await fetch('/api/leads');
      const leadsData = await leadsRes.json();
      if (leadsData.leads) setLeads(leadsData.leads);
    }
  };

  useEffect(() => {
    (async () => {
      const authRes = await fetch('/api/auth/me');
      const authData = await authRes.json();
      setUser(authData.user);
    })().catch(() => router.push('/login'));

    (async () => {
      const leadsRes = await fetch('/api/leads');
      const leadsData = await leadsRes.json();
      if (leadsData.leads) setLeads(leadsData.leads);
    })();

    intervalRef.current = setInterval(() => {
      setNow(Date.now());
      (async () => {
        const r = await fetch('/api/leads');
        const d = await r.json();
        if (d.leads) setLeads(d.leads);
      })();
    }, 10000);

    return () => clearInterval(intervalRef.current);
  }, [router]);

  const isOverdue = (date) => new Date(date) < new Date(now);
  const isStale = (date) => (now - new Date(date).getTime()) > 7 * 24 * 60 * 60 * 1000;

  return (
    <div className="min-h-screen bg-gray-100">
      <Nav role="agent" />

      <main className="p-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">My Leads</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {leads.length === 0 ? (
            <p className="text-gray-500 col-span-full">No leads assigned yet.</p>
          ) : (
            leads.map((lead) => (
              <div
                key={lead._id}
                className={`bg-white rounded-lg shadow-lg p-6 transition-transform transform hover:scale-105 ${
                  lead.followUpDate && isOverdue(lead.followUpDate)
                    ? 'border-l-4 border-red-500'
                    : lead.lastActivityAt && isStale(lead.lastActivityAt)
                    ? 'border-l-4 border-yellow-500'
                    : ''
                }`}
              >
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">{lead.name}</h2>
                  <p className="text-gray-600">{lead.propertyInterest}</p>
                </div>

                <div className="flex items-center text-gray-700 mb-2">
                  <Phone size={16} className="mr-2" />
                  <span>{lead.phone}</span>
                </div>

                <div className="text-lg font-semibold text-gray-800 mb-4">
                  Budget: {lead.budget}M
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <select
                      value={lead.status}
                      onChange={(e) => updateLead(lead._id, { status: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Closed">Closed</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-600 flex items-center">
                      <Calendar size={16} className="mr-2" />
                      Follow-up Date
                    </label>
                    <input
                      type="date"
                      value={lead.followUpDate ? new Date(lead.followUpDate).toISOString().split('T')[0] : ''}
                      onChange={(e) => updateLead(lead._id, { followUpDate: new Date(e.target.value) })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    {lead.followUpDate && isOverdue(lead.followUpDate) && (
                      <p className="text-red-600 text-xs mt-1 flex items-center">
                        <AlertTriangle size={14} className="mr-1" /> Overdue
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-600 flex items-center">
                      <Edit size={16} className="mr-2" />
                      Notes
                    </label>
                    <textarea
                      defaultValue={lead.notes || ''}
                      onBlur={(e) => updateLead(lead._id, { notes: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      rows="3"
                      placeholder="Add notes..."
                    />
                  </div>

                  <a
                    href={`https://wa.me/92${lead.phone.replace(/\D/g, '').slice(-10)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-full text-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    WhatsApp
                  </a>
                </div>

                {lead.lastActivityAt && isStale(lead.lastActivityAt) && (
                  <p className="text-yellow-600 text-xs mt-4 flex items-center">
                    <Clock size={14} className="mr-1" /> No activity for 7+ days
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
