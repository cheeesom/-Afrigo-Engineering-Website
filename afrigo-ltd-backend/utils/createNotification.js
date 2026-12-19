import Notification from "../model/notificationModel.js";

const createNotification = async ({
  title,
  message,
  type,
  entityId = null,
}) => {
  try {
    await Notification.create({
      title,
      message,
      type,
      entityId,
    });
  } catch (error) {
    // A notification failure should not cancel the main action.
    console.error("Notification creation error:", error);
  }
};

export default createNotification;
