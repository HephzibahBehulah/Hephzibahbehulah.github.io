# Homepage: profile and connected learning

The root `/` serves `apps/public/index.html`. Its landing composition follows
the approved desktop/mobile concept: personal profile hero, connected diagram,
four capability cards, five brand cards, a wired Intelligence/OSINT explorer,
and AI/Terminal/Bible learning cards. Products and Films remain separate pages;
their HTML, assets and catalog content are unchanged by this migration.

The full profile and live learning tools are real homepage sections. Hash menus
reveal and navigate to `/#profile`, `/#intelligence-tree`, `/#ai-agent`,
`/#terminal` and `/#bible-quiz`; the first landing view stays compact. Existing
AI, terminal and quiz engines are reused unchanged. Optional rich AI-rendering
libraries load when the AI section is opened, so external CDNs do not block the
homepage. The standard language/account/theme controls remain available; on
mobile language/account controls move into the menu to preserve the approved
compact header. Five brands remain adjacent to the logo and in the footer.

## Public presentation

The professional story and three selected projects use public-facing copy.
The projects' public availability was checked against the public GitHub API.
There is no automatic repository feed, repository count, update timestamp,
live-data banner, identity/status matrix or owner-facing operational panel.
The removed GitHub widget/controller is not loaded by the homepage.
Do not reintroduce internal labels, private endpoints or unpublished repositories.

The Intelligence Tree links actual workspaces and verified public project
stories. It has no generic Resource Matrix/Learning Lab filler, unavailable
repository leaves or self-referencing resource links. Its SVG wires are drawn
against the actual responsive positions of the branch nodes. All links remain
normal keyboard-accessible anchors. Reset clears the selected branch. The
compact explorer includes contextual challenges and explanatory feedback.

Bible links point only to AdigunBible and Adigun-AiBible. The existing local
Scripture-knowledge quiz remains available; it does not depend on the removed
third-party Gen Z Bible page.

## Address migration

`/profile-tools` is now a small compatibility page forwarding old bookmarks to
the matching homepage section, without serving the obsolete repository feed.
Legacy `profile-hub`, `tree`, `public-ai-agent` and `genzBible` hashes are mapped
to the new section names. Old homepage product/film and POWERGRID experiment
bookmarks forward to their relevant existing destinations. The default homepage
URL is `/`, with no mandatory tool or hub hash.

## Verification

Node tests check learning-tool controls and engines, anchor integrity, absence
of obsolete public operational copy, owned Bible links, and compatibility
forwarding. Browser checks cover the challenge, curated story, AI request wiring,
terminal CIDR calculation, quiz, connected tree, old hashes, mobile menu and both
themes from 280px to 2560px. Additional checks open every live tool panel at phone,
tablet and laptop widths. Local tests mock the AI response to verify wiring;
production checks must distinguish a real backend response from a mocked result.
Linux WebKit testing may need `/var/tmp` media/cache write access. Physical-device
checks are separate from browser emulation.

Use the root AGENTS.md deployment contract: GitHub Actions alone deploys main.
Verify production serves the merged commit before declaring the change deployed.
