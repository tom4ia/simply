# Changelog

Notable changes in simply, formerly Mempal. This file covers what changed after version 4.2.7. Version numbers match `SB_VERSION` in `src/env.ts` and the desktop app release.

## [Unreleased]

**New**

- The dashboard can be opened at heysimply.ai/panel/. Your browser talks straight to your own Worker, and nothing passes through our site. Your Worker's own address keeps working.
- Settings in the dashboard always shows your simply address and your connection link, under Connections, each with a Copy button.
- A simply memory set up from now on with the web installer finds memories in Spanish much better. It uses the multilingual search model `@cf/baai/bge-m3` with an index of its own size (1024). In our test of 20 facts and 20 reworded questions, the right memory came first for 14 Spanish questions instead of 3, and for 13 English ones instead of 12. The larger index holds fewer entries within Cloudflare's free allowance: about 4,800 instead of 13,000. simply memories that already exist, the Deploy button and manual setup keep the English model and its index.
- The web installer is available in Spanish, with an ES / EN switch. It follows the link that opened it (`?lang=es`), then your last choice, then the browser. The desktop app is still in English and Italian.
