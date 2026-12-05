/**
 * The Worker's entry point (issue 147): Astro's handler, with EmDash's
 * scheduled handler for the Cron Trigger (scheduled publishing, backups,
 * maintenance) and its plugin bridge.
 */
export {
  EmDashWorker as default,
  EmDashRoom,
  EmDashRoomSite,
  PluginBridge,
} from "@emdash-cms/cloudflare/worker";
