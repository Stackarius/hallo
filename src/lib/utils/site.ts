import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";

export const siteMetadata = {
  title: {
    default: `${APP_NAME} | eSIMs & Virtual Numbers for Nigeria`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default" as const,
    title: APP_NAME,
  },
  formatDetection: { telephone: false },
};
