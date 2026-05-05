import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Lead from '@/models/Lead';
import { getUser } from '@/lib/authMiddleware';

export async function GET(req) {
  try {
    const user = await getUser(req);

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }

    await connectDB();

    const leads = await Lead.find()
      .select('name email phone propertyInterest budget status score assignedTo createdAt notes')
      .lean();

    // Build CSV
    const headers = ['name', 'email', 'phone', 'propertyInterest', 'budget', 'status', 'score', 'assignedTo', 'createdAt', 'notes'];
    const csvRows = leads.map(lead => [
      `"${lead.name}"`,
      `"${lead.email}"`,
      `"${lead.phone}"`,
      `"${lead.propertyInterest || ''}"`,
      lead.budget,
      `"${lead.status}"`,
      `"${lead.score}"`,
      `"${lead.assignedTo || ''}"`,
      `"${new Date(lead.createdAt).toISOString()}"`,
      `"${(lead.notes || '').replace(/"/g, '""')}"`
    ]);

    const csv = [headers.join(','), ...csvRows.map(row => row.join(','))].join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="leads.csv"'
      }
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ message: 'Export failed' }, { status: 500 });
  }
}