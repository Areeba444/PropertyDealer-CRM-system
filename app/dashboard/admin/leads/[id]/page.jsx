'use client';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Mail, Phone, DollarSign, Tag, User, Calendar, Edit3, Clock } from 'lucide-react';
import Nav from '@/lib/components/Nav';

export default function LeadDetail() {
  const params = useParams();
  const id = params.id;
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [note, setNote] = useState('');

  const fetchActivities = () => {
    fetch(`/api/leads/${id}/activity`)
      .then((r) => r.json())
      .then((d) => {
        if (d.activities) setActivities(d.activities);
      });
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    const r = await fetch(`/api/leads/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: note }),
    });
    if (r.ok) {
      setNote('');
      fetch(`/api/leads/${id}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.lead) setLead(d.lead);
        });
      fetchActivities();
    }
  };

  useEffect(() => {
    if (id) {
      fetch(`/api/leads/${id}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.lead) setLead(d.lead);
        });
      fetchActivities();
    }
  }, [id]);

  if (!lead) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <Nav role="admin" />

      <main className="p-8 max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">{lead.name}</h1>
          <p className="text-gray-600">Lead Details and Activity</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lead Details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Lead Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <DetailItem icon={<Mail />} label="Email" value={lead.email} />
                <DetailItem icon={<Phone />} label="Phone" value={lead.phone} />
                <DetailItem icon={<DollarSign />} label="Budget" value={`${lead.budget}M`} />
                <DetailItem icon={<Tag />} label="Status" value={lead.status} />
                <DetailItem icon={<User />} label="Assigned To" value={lead.assignedTo?.name || 'Unassigned'} />
                <DetailItem icon={<Calendar />} label="Priority" value={lead.score} />
              </div>
            </div>

            {/* Add Note */}
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Add a Note</h2>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Type your note here..."
                className="w-full px-4 py-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500"
                rows="4"
              />
              <button
                onClick={handleAddNote}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
              >
                Add Note
              </button>
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Activity Timeline</h2>
            <div className="space-y-6">
              {activities.length === 0 ? (
                <p className="text-gray-500">No activities recorded yet.</p>
              ) : (
                activities.map((activity, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center">
                        <Edit3 size={20} />
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{activity.action}</p>
                      <p className="text-gray-600 text-sm">{activity.details}</p>
                      <p className="text-xs text-gray-400 mt-1 flex items-center">
                        <Clock size={12} className="mr-1" />
                        {new Date(activity.timestamp).toLocaleString()} by {activity.performedBy}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <div className="flex items-center">
      <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full mr-4">
        {icon}
      </div>
      <div>
        <p className="text-gray-500 text-sm">{label}</p>
        <p className="font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  );
}