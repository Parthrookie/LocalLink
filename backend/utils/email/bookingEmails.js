import sendEmail from "./sendEmail.js";
import emailTemplate from "./emailTemplate.js";

export const sendBookingRequestEmail = async (booking) => {
  const html = emailTemplate({
    title: "New Booking Request",
    heading: "📅 New Booking Request",
    content: `
      <p>Hi <strong>${booking.provider.name}</strong>,</p>

      <p>
        You have received a new booking request on <strong>LocalLink</strong>.
      </p>

      <table style="border-collapse: collapse; margin-top: 20px;">
        <tr>
          <td><strong>Customer:</strong></td>
          <td>${booking.customer.name}</td>
        </tr>

        <tr>
          <td><strong>Service:</strong></td>
          <td>${booking.serviceName}</td>
        </tr>

        <tr>
          <td><strong>Date:</strong></td>
          <td>${new Date(booking.bookingDate).toLocaleString()}</td>
        </tr>

        <tr>
          <td><strong>Phone:</strong></td>
          <td>${booking.phone}</td>
        </tr>

        <tr>
          <td><strong>Address:</strong></td>
          <td>${booking.address}</td>
        </tr>
      </table>

      ${
        booking.description
          ? `
      <p style="margin-top:20px;">
        <strong>Description:</strong><br/>
        ${booking.description}
      </p>
      `
          : ""
      }
    `,
  });

  return sendEmail({
    to: booking.provider.email,
    subject: "LocalLink • New Booking Request",
    text: `You have received a new booking request from ${booking.customer.name}.`,
    html,
  });
};

export const sendBookingAcceptedEmail = async (booking) => {
  const html = emailTemplate({
    title: "Booking Accepted",
    heading: "✅ Booking Accepted",
    content: `
      <p>Hi <strong>${booking.customer.name}</strong>,</p>

      <p>
        Great news! Your booking request has been accepted.
      </p>

      <p>
        <strong>Provider:</strong> ${booking.provider.name}
      </p>

      <p>
        <strong>Service:</strong> ${booking.serviceName}
      </p>

      <p>
        <strong>Date:</strong>
        ${new Date(booking.bookingDate).toLocaleString()}
      </p>
    `,
  });

  return sendEmail({
    to: booking.customer.email,
    subject: "LocalLink • Booking Accepted",
    text: "Your booking has been accepted.",
    html,
  });
};

export const sendBookingRejectedEmail = async (booking) => {
  const html = emailTemplate({
    title: "Booking Rejected",
    heading: "Booking Request Rejected",
    content: `
      <p>Hi <strong>${booking.customer.name}</strong>,</p>

      <p>
        Unfortunately, your booking request could not be accepted.
      </p>

      <p>
        <strong>Provider:</strong> ${booking.provider.name}
      </p>

      <p>
        You may contact the provider or choose another service provider.
      </p>
    `,
  });

  return sendEmail({
    to: booking.customer.email,
    subject: "LocalLink • Booking Rejected",
    text: "Your booking request has been rejected.",
    html,
  });
};

export const sendBookingCancelledEmail = async (booking) => {
  const html = emailTemplate({
    title: "Booking Cancelled",
    heading: "Booking Cancelled",
    content: `
      <p>Hi <strong>${booking.provider.name}</strong>,</p>

      <p>
        The customer has cancelled the following booking.
      </p>

      <p>
        <strong>Customer:</strong> ${booking.customer.name}
      </p>

      <p>
        <strong>Service:</strong> ${booking.serviceName}
      </p>

      <p>
        <strong>Date:</strong>
        ${new Date(booking.bookingDate).toLocaleString()}
      </p>
    `,
  });

  return sendEmail({
    to: booking.provider.email,
    subject: "LocalLink • Booking Cancelled",
    text: "A booking has been cancelled by the customer.",
    html,
  });
};

export const sendBookingCompletedEmail = async (booking) => {
  const html = emailTemplate({
    title: "Booking Completed",
    heading: "🎉 Booking Completed",
    content: `
      <p>Hi <strong>${booking.customer.name}</strong>,</p>

      <p>
        Your booking has been marked as completed.
      </p>

      <p>
        Thank you for using <strong>LocalLink</strong>.
      </p>

      <p>
        We hope you had a great experience.
      </p>
    `,
  });

  return sendEmail({
    to: booking.customer.email,
    subject: "LocalLink • Booking Completed",
    text: "Your booking has been completed.",
    html,
  });
};