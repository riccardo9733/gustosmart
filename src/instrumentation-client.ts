import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  environment: process.env.NODE_ENV,

  // Capture 100% of traces in dev, 10% in production
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,

  integrations: [
    // Enable Session Replay
    Sentry.replayIntegration(),
  ],

  // Capture replays for 10% of all sessions, plus 100% of sessions with an error
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // Respect user tracking consent before sending events to Sentry
  beforeSend(event) {
    if (typeof window !== "undefined") {
      const allowTracking = localStorage.getItem("gustosmart_allow_tracking") !== "false";
      if (!allowTracking) {
        return null;
      }
    }
    return event;
  },
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
