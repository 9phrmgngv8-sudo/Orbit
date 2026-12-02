# Library rules
- Resolve city names for weather, air, prayers and sky through the shared server-only city resolver; this keeps multilingual selection consistent without nesting server functions.
- Keep collection membership and outward trip-share text in browser-safe helpers; this prevents navigation counts and privacy behavior from diverging between controls.
- Compare meaningful readings separately from request timestamps for refresh feedback; unchanged sources and failed requests must not be presented as new data.- Bound paid server work with browser-safe guards in lib/usage-limits: per-user daily AI quotas claimed atomically via claim_ai_usage, and short in-memory caches for repeated Maps lookups.
