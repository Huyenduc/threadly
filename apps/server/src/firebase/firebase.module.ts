import { Global, Module } from "@nestjs/common";
import {
  applicationDefault,
  cert,
  getApp,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FIREBASE_AUTH } from "./firebase.constants";

function createFirebaseApp() {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const hasPartialServiceAccount = Boolean(clientEmail || privateKey);

  if (hasPartialServiceAccount && !(projectId && clientEmail && privateKey)) {
    throw new Error(
      "FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY must be set together",
    );
  }

  const credential =
    projectId && clientEmail && privateKey
      ? cert({
          projectId,
          clientEmail,
          privateKey: privateKey.replace(/\\n/g, "\n"),
        })
      : applicationDefault();

  return initializeApp({ credential, projectId });
}

@Global()
@Module({
  providers: [
    {
      provide: FIREBASE_AUTH,
      useFactory: () => getAuth(createFirebaseApp()),
    },
  ],
  exports: [FIREBASE_AUTH],
})
export class FirebaseModule {}
