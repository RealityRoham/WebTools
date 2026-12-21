# Security and trust boundaries

Send suspected issues privately to RealityRoham through GitHub private vulnerability reporting if enabled. Include version, browser and minimal reproduction. Keep credentials and private drafts out of public issues.

The PHP entry has no user-code processing or write endpoint. The host page serves self-hosted scripts and applies a restrictive CSP. The runner uses a distinct CSP for compilation. It requires an opaque origin and direct parent, accepts a single initialization message with a private MessageChannel and returns bounded log messages. Preview frames allow scripts without same-origin, popup, form or top-navigation permissions. The host displays logs as text. Drafts reside in localStorage on this origin.

Use a dedicated origin with no sensitive apps or authenticated services. Sandbox isolation does not guarantee availability, confidentiality of pasted content or network isolation. An infinite loop can hang a tab, and frame navigations may contact external sites. Never paste secrets. Downloaded projects run outside the preview sandbox. Review code and dependencies before opening or deploying. No independent security audit has been performed.
