import {
  sendProviderApprovedEmail,
  sendProviderRejectedEmail,
  sendProviderResubmittedEmail,
  sendProviderSubmittedEmail,
} from "../utils/email/providerEmails.js";
import { sendNotification } from "../socket/socket.js";
import {
  sendBookingRequestEmail,
  sendBookingAcceptedEmail,
  sendBookingRejectedEmail,
  sendBookingCancelledEmail,
  sendBookingCompletedEmail,
} from "../utils/email/bookingEmails.js";
import NotificationRepository from "./notificationRepository.js";

class NotificationService {
  static async providerSubmitted(provider) {
    try {
      await sendProviderSubmittedEmail(provider);

      const notification = await NotificationRepository.create({
       recipient: provider._id,
recipientModel: "Provider",
        title: "Application Received",
        message:
          "Your provider application has been received and is under review.",
        type: "provider",
        link: "/profile",
        metadata: {
          providerId: provider._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error(
        "Failed to send provider submitted notification:",
        error.message,
      );
    }
  }

  static async providerApproved(provider) {
    try {
      await sendProviderApprovedEmail(provider);

      const notification = await NotificationRepository.create({
        recipient: provider._id,
recipientModel: "Provider",
        title: "Application Approved",
        message:
          "Congratulations! Your provider application has been approved.",
        type: "provider",
        link: "/my-bookings",
        metadata: {
          providerId: provider._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error(
        "Failed to send provider approved notification:",
        error.message,
      );
    }
  }

  static async providerRejected(provider, reason) {
    try {
      await sendProviderRejectedEmail(provider, reason);

      const notification = await NotificationRepository.create({
        recipient: provider._id,
recipientModel: "Provider",
        title: "Application Rejected",
        message: `Reason: ${reason}`,
        type: "provider",
        link: "/my-bookings",
        metadata: {
          providerId: provider._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error(
        "Failed to send provider rejected notification:",
        error.message,
      );
    }
  }

  static async providerResubmitted(provider) {
    try {
      await sendProviderResubmittedEmail(provider);

      const notification = await NotificationRepository.create({
       recipient: provider._id,
recipientModel: "Provider",
        title: "Application Resubmitted",
        message: "Your updated application has been submitted for review.",
        type: "provider",
        link: "/profile",
        metadata: {
          providerId: provider._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error(
        "Failed to send provider resubmitted notification:",
        error.message,
      );
    }
  }

  static async bookingRequested(booking) {
    try {
      try {
        await sendBookingRequestEmail(booking);
      } catch (error) {
        console.error("Booking request email failed:", error.message);
      }

      const notification = await NotificationRepository.create({
        recipient: booking.provider._id,
        recipientModel: "Provider",
        title: "New Booking Request",
        message: `${booking.customer.name} requested "${booking.serviceName}".`,
        type: "booking",
        link: "/provider-requests",
        metadata: {
          bookingId: booking._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error(error);
    }
  }

  static async bookingAccepted(booking) {
    try {
      await sendBookingAcceptedEmail(booking);

      const notification = await NotificationRepository.create({
        recipient: booking.customer._id,
        recipientModel: "User",
        title: "Booking Accepted",
        message: `${booking.provider.name} accepted your booking.`,
        type: "booking",
        link: "/booking-history",
        metadata: {
          bookingId: booking._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error("Notification error:", error);
    }
  }

  static async bookingRejected(booking) {
    try {
      await sendBookingRejectedEmail(booking);

      const notification = await NotificationRepository.create({
        recipient: booking.customer._id,
        recipientModel: "User",
        title: "Booking Rejected",
        message: `${booking.provider.name} rejected your booking your refund will be issued in 24 hours`,
        type: "booking",
        link: "/my-bookings",
        metadata: {
          bookingId: booking._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error(
        "Failed to send booking rejected notification:",
        error.message,
      );
    }
  }

  static async bookingCancelled(booking) {
    try {
      await sendBookingCancelledEmail(booking);

      const notification = await NotificationRepository.create({
        recipient: booking.provider._id,
        recipientModel: "Provider",
        title: "Booking Cancelled",
        message: `${booking.customer.name} cancelled a booking.`,
        type: "booking",
        link: "/provider-requests",
        metadata: {
          bookingId: booking._id,
        },
      });

      sendNotification(
        notification.recipient,
        notification.recipientModel,
        notification,
      );
    } catch (error) {
      console.error(
        "Failed to send booking cancelled notification:",
        error.message,
      );
    }
  }

  static async bookingCompleted(booking) {
    try {
      await sendBookingCompletedEmail(booking);
    } catch (error) {
      console.error(
        "Failed to send booking completed notification:",
        error.message,
      );
    }
  }
}

export default NotificationService;
