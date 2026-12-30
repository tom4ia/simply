# Changelog

Notable changes in simply, formerly Mempal. This file covers what changed after version 4.2.7. Version numbers match `SB_VERSION` in `src/env.ts` and the desktop app release.

## [Unreleased]

**New**

- Settings in the dashboard always shows your Mempal address and your connection link, under Connections, each with a Copy button.
- A Mempal set up from now on with the web installer finds memories in Spanish much better. It uses the multilingual search model `@cf/baai/bge-m3` with an index of its own size (1024). In our test of 20 facts and 20 reworded questions, the right memory came first for 14 Spanish questions instead of 3, and for 13 English ones instead of 12. The larger index holds fewer entries within Cloudflare's free allowance: about 4,800 instead of 13,000. Mempals that already exist, the Deploy button and manual setup keep the English model and its index.
- When the web installer finds a simply memory you already have, it offers **Use another Cloudflare account**, which starts a new Cloudflare sign-in and says how to pick the other account. The memory it found is not changed.
- The web installer is available in Spanish, with an ES / EN switch. It follows the link that opened it (`?lang=es`), then your last choice, then the browser. The desktop app is still in English and Italian.
