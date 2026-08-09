import { SetMetadata } from "@nestjs/common";
import { ALLOW_UNPROVISIONED_KEY } from "./auth.constants";

export const AllowUnprovisioned = () =>
  SetMetadata(ALLOW_UNPROVISIONED_KEY, true);
