import { renderAppIcon } from "@/lib/seo/app-icon";

/** 180×180 home-screen icon for iOS, generated at build time (no binary in the repo). */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return renderAppIcon(size.width);
}
