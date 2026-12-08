KCM COLLECTS V4 — CROSS-PLATFORM FOUNDATION

This package is an installable Progressive Web App (PWA) preview. It runs in Android Chrome and can be added to the iPhone home screen from Safari. It is not yet a native Play Store / App Store binary.

Included now: premium mobile UI, V3 catalogue migration, local collection editing, per-decoration notes, manual image uploads, add-decoration form, wishlist/buy list, local profile, sample leaderboard UI, XP/levels, printable progress report, JSON backup/restore, intro video.

IMPORTANT LIMITATIONS
- Profile, XP, notes, images, shopping list and collection currently save locally in this browser/device.
- Leaderboard rows marked as samples are demo data, not real users.
- Cross-device account sync and a real global/friends leaderboard require Supabase project credentials and secure database policies.
- Native iOS/Android store builds require a Flutter project/build pipeline and store developer accounts.
- Decoration images are not all bundled; add missing images from each decoration's detail popup.

DEPLOYMENT
Upload the files in this folder to a NEW repository or a separate folder in your existing repository. Do not overwrite the V3 repository root if you want to keep V3 available. For GitHub Pages, choose main / root.

V3 DATA
On first launch in the same browser, the app attempts to migrate the V3 localStorage key coc-deco-collector-v1. Alternatively use More > Import V3 / backup JSON. Export a V3 backup first.
