import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_PORT === "465", // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendLeadCreatedEmail(lead) {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.ADMIN_EMAIL,
    subject: `New Lead: ${lead.name}`,
    html: `
      <h2 style="color: #333;">New Lead Created</h2>
      <p>A new lead has been added to the CRM. Here are the details:</p>
      <table border="1" cellpadding="10" style="border-collapse:collapse; width: 100%;">
        <tr style="background-color: #f2f2f2;">
          <td style="width: 30%;"><b>Name</b></td>
          <td>${lead.name}</td>
        </tr>
        <tr>
          <td><b>Email</b></td>
          <td><a href="mailto:${lead.email}">${lead.email}</a></td>
        </tr>
        <tr>
          <td><b>Phone</b></td>
          <td><a href="tel:${lead.phone}">${lead.phone}</a></td>
        </tr>
        <tr>
          <td><b>Property Interest</b></td>
          <td>${lead.propertyInterest}</td>
        </tr>
        <tr>
          <td><b>Budget</b></td>
          <td>PKR ${Number(lead.budget).toLocaleString()}</td>
        </tr>
        <tr>
          <td><b>Priority</b></td>
          <td style="font-weight: bold; color: ${lead.score === 'High' ? '#c00' : lead.score === 'Medium' ? '#f5a623' : '#008000'};">${lead.score}</td>
        </tr>
      </table>
      <p>Please log in to the dashboard to assign this lead.</p>
    `,
  });
}

export async function sendLeadAssignedEmail(lead, agentEmail, agentName) {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: agentEmail,
    subject: `Lead Assigned to You: ${lead.name}`,
    html: `
      <h2 style="color: #333;">Hello ${agentName},</h2>
      <p>A new lead has been assigned to you. Please follow up promptly.</p>
      <table border="1" cellpadding="10" style="border-collapse:collapse; width: 100%;">
        <tr style="background-color: #f2f2f2;">
          <td style="width: 30%;"><b>Name</b></td>
          <td>${lead.name}</td>
        </tr>
        <tr>
          <td><b>Email</b></td>
          <td><a href="mailto:${lead.email}">${lead.email}</a></td>
        </tr>
        <tr>
          <td><b>Phone</b></td>
          <td><a href="tel:${lead.phone}">${lead.phone}</a></td>
        </tr>
        <tr>
          <td><b>Property Interest</b></td>
          <td>${lead.propertyInterest}</td>
        </tr>
        <tr>
          <td><b>Budget</b></td>
          <td>PKR ${Number(lead.budget).toLocaleString()}</td>
        </tr>
        <tr>
          <td><b>Priority</b></td>
          <td style="font-weight: bold; color: ${lead.score === 'High' ? '#c00' : lead.score === 'Medium' ? '#f5a623' : '#008000'};">${lead.score}</td>
        </tr>
      </table>
      <p>You can view and manage the lead by logging into the CRM dashboard.</p>
    `,
  });
}