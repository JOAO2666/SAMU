import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export const requestNotificationPermission = async (): Promise<boolean> => {
  try {
    if (Capacitor.isNativePlatform()) {
      const permStatus = await LocalNotifications.checkPermissions();
      if (permStatus.display === 'granted') {
        return true;
      }
      const request = await LocalNotifications.requestPermissions();
      return request.display === 'granted';
    } else {
      if (!("Notification" in window)) return false;
      if (Notification.permission === "granted") return true;
      if (Notification.permission !== "denied") {
        const permission = await Notification.requestPermission();
        return permission === "granted";
      }
      return false;
    }
  } catch (error) {
    console.warn("Notification permission error:", error);
    return false;
  }
};

export const sendNotification = async (title: string, body: string) => {
  if (Capacitor.isNativePlatform()) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: new Date().getTime(),
            title,
            body,
            schedule: { at: new Date(Date.now() + 100) }, // Immediato
            sound: undefined,
            attachments: undefined,
            actionTypeId: '',
            extra: null
          }
        ]
      });
    } catch (e) {
      console.warn("Local notification error", e);
    }
  } else {
    if (("Notification" in window) && Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/ambulance-icon.png",
      });
    }
  }
};
