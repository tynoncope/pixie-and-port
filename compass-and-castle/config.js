// Pixie & Port — Central Configuration for Daily Feed, AdSense & Site Compliance
// Edit this one file when deploying to your own domain.

const SITE_CONFIG = {
  siteName: 'Pixie & Port',
  domain: 'https://your-domain.example',
  contactEmail: 'hello@your-domain.example',
  lastPolicyUpdate: 'December 30, 2026',

  dailyFeed: {
    // Updated once a day by scripts/update-daily-data.mjs via GitHub Actions
    url: 'data/daily-feed.json',
    scheduleLabel: 'Auto-updates daily at 06:00 UTC',
    enableAutoFetch: true
  },

  adsense: {
    // Step 1: Set enabled: true once Google AdSense approves your domain.
    // Step 2: Paste your ca-pub-... ID from AdSense -> Account -> Account information.
    // Step 3: Paste each ad unit's data-ad-slot number from AdSense -> Ads -> By ad unit.
    enabled: false,
    // Shows clean, non-intrusive preview placeholders while designing (before approval).
    previewPlaceholders: true,
    publisherId: 'ca-pub-XXXXXXXXXXXXXXXX',
    slots: {
      topLeaderboard: '0000000001',   // 728x90 / Responsive display under finder bar
      inFeedBanner: '0000000002',     // Responsive display between sections
      sidebarRectangle: '0000000003', // 300x250 / Responsive in workspace sidebar
      fleetFooter: '0000000004'       // Responsive display under Fleet Tracker
    }
  },

  // Optional affiliate disclosure flag (recommended if adding hotel/excursion links)
  showAffiliateNotice: true
};
