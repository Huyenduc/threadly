import { applicationId } from "expo-application";
import * as IntentLauncher from "expo-intent-launcher";
import * as ExpoNotifications from "expo-notifications";
import { Linking } from "react-native";
import { isAndroid, isIOS, isWeb } from "./device";

export const requestNotificationPermission = async (
  navigateToAppSettings?: boolean,
): Promise<{ isGranted: boolean; openedSetting?: boolean }> => {
  if (isAndroid || isIOS) {
    const existingPermission = await ExpoNotifications.getPermissionsAsync();

    if (existingPermission.granted) {
      return { isGranted: true, openedSetting: false };
    }

    const requestedPermission =
      await ExpoNotifications.requestPermissionsAsync();

    if (requestedPermission.granted) {
      return { isGranted: true, openedSetting: false };
    }

    let openedSetting = false;

    if (!requestedPermission.canAskAgain && navigateToAppSettings) {
      if (isAndroid && applicationId) {
        await IntentLauncher.startActivityAsync(
          IntentLauncher.ActivityAction.APP_NOTIFICATION_SETTINGS,
          {
            extra: {
              "android.provider.extra.APP_PACKAGE": applicationId,
            },
          },
        );
        openedSetting = true;
      } else if (isIOS) {
        await Linking.openURL("app-settings:");
        openedSetting = true;
      }

      const currentPermission = await ExpoNotifications.getPermissionsAsync();
      return { isGranted: currentPermission.granted, openedSetting };
    }

    return { isGranted: false, openedSetting };
  }

  if (isWeb && typeof Notification !== "undefined") {
    if (Notification.permission === "granted") {
      return { isGranted: true };
    }

    const permission = await Notification.requestPermission();
    return { isGranted: permission === "granted" };
  }

  return { isGranted: false };
};
