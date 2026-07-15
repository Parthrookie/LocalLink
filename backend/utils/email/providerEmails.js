import sendEmail from "./sendEmail.js";
import emailTemplate from "./emailTemplate.js";

export const sendProviderSubmittedEmail = async (provider) => {
  const html = emailTemplate({
    title: "Application Received",
    heading: "Application Received",
    content: `
      <p>Hi <strong>${provider.name}</strong>,</p>

      <p>
        Thank you for registering as a provider on <strong>LocalLink</strong>.
      </p>

      <p>
        Your application has been received successfully and is currently under review.
      </p>

      <p>
        We'll notify you once our admin team has reviewed your application.
      </p>
    `,
  });

  return sendEmail({
    to: provider.email,
    subject: "LocalLink • Application Received",
    text:
      "Your provider application has been received and is currently under review.",
    html,
  });
};

export const sendProviderApprovedEmail = async (provider) => {
  const html = emailTemplate({
    title: "Application Approved",
    heading: "🎉 Congratulations!",
    content: `
      <p>Hi <strong>${provider.name}</strong>,</p>

      <p>
        Your provider application has been <strong>approved</strong>.
      </p>

      <p>
        Your profile is now visible to customers on LocalLink.
      </p>

      <p>
        Thank you for being part of our platform.
      </p>
    `,
  });

  return sendEmail({
    to: provider.email,
    subject: "LocalLink • Application Approved",
    text:
      "Congratulations! Your provider application has been approved.",
    html,
  });
};

export const sendProviderRejectedEmail = async (
  provider,
  rejectionReason,
) => {
  const html = emailTemplate({
    title: "Application Rejected",
    heading: "Application Needs Attention",
    content: `
      <p>Hi <strong>${provider.name}</strong>,</p>

      <p>
        Unfortunately, your provider application could not be approved at this time.
      </p>

      <p>
        <strong>Feedback:</strong>
      </p>

      <blockquote
        style="
          background:#f3f4f6;
          border-left:4px solid #2563eb;
          padding:12px 16px;
          margin:16px 0;
        "
      >
        ${rejectionReason}
      </blockquote>

      <p>
        Please update your application and submit it again for review.
      </p>
    `,
  });

  return sendEmail({
    to: provider.email,
    subject: "LocalLink • Application Rejected",
    text: `Your application was rejected. Feedback: ${rejectionReason}`,
    html,
  });
};

export const sendProviderResubmittedEmail = async (provider) => {
  const html = emailTemplate({
    title: "Application Resubmitted",
    heading: "Application Resubmitted",
    content: `
      <p>Hi <strong>${provider.name}</strong>,</p>

      <p>
        Your updated provider application has been received successfully.
      </p>

      <p>
        It has been sent back to our admin team for review.
      </p>

      <p>
        We'll notify you once the review is complete.
      </p>
    `,
  });

  return sendEmail({
    to: provider.email,
    subject: "LocalLink • Application Resubmitted",
    text:
      "Your updated provider application has been resubmitted for review.",
    html,
  });
};