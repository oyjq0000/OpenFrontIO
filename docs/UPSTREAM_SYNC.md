# Upstream review log

This fork intentionally does not merge upstream `main` wholesale. It preserves the local-only single-player boundary and reviews later upstream commits individually.

- Initial upstream baseline: `bb8af015b515b3b717bd4d901074c5f4c16641cb`
- Latest upstream reviewed through: `8e6909360c8d4907f113242a856f35af48a2e5fc`
- Review date: 2026-09-22
- Upstream: https://github.com/openfrontio/OpenFrontIO
- Fork: https://github.com/oyjq0000/OpenFrontIO

## Adopted

| Upstream commit                            | Decision | Fork effect                                                                                                             |
| ------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `4bf92e3c98201326003f790839e04dfcc43ff41a` | ADOPT    | Core economy balance: trade saturation midpoint 230→330 and train midpoint 500→560, with upstream regression snapshots. |
| `8a20597f6631e733f40e9a1dec2d2012cc916df4` | ADOPT    | Local event UI now resolves translated unit names for intercepted/destroyed units; includes Core/client tests.          |
| `8e6909360c8d4907f113242a856f35af48a2e5fc` | ADOPT    | Channel Islands terrain/map data fix used by local play; generated map data and open-resource assets updated.           |

## Skipped

| Upstream commit                            | Decision | Reason                                                                                                                                                                                                                                                                  |
| ------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `95e0a9aad57f776870b8e2d730db5055f5507d64` | SKIP     | Token-login/Auth modal retry fix. Local single-player bootstrap does not use the account/token-login path.                                                                                                                                                              |
| `7defd2483b160b41f45a8363d4453435f6832740` | SKIP     | Multiplayer SocketIngress logging only; server runtime is outside this fork's supported distribution.                                                                                                                                                                   |
| `3ac07c1670cff68d5abb5fef569d6f9fada54c6b` | SKIP     | MLS v5.17 bulk translation refresh. No local-only correctness fix; importing thousands of unrelated localization lines would add review noise without changing the supported runtime boundary.                                                                          |
| `99eeddb93531d596e769c4612454f0b6fb251f1b` | SKIP     | Upstream server-resolution hardening for static/multiplayer pages. The local fork returns into its local bootstrap before server-list/lobby transport; adopting this would expand unrelated multiplayer-path divergence without affecting the supported Play Solo path. |

## Verification

The adopted commits must pass the fork's full local-only gate before merge:

- `npm test`
- `npm run build-game-library`
- `npm run lint`
- `npx prettier --check .`
- `git diff --check`
- browser smoke with normal network, blocked official domains, and loaded-match connection loss
- Nations advanced-behavior regression
- final proprietary-runtime-asset audit

The initial baseline remains unchanged for provenance. Exact corresponding source for every distributed build is the fork commit embedded by `build-game-library`.

## 2026-10-30 selective Nations AI integration

- Source base: fork `41472100457827e8cf09b30e8b8947bd02631b14` (already includes six local fixes/tests for attack refund and water-nuke edge cases).
- ADOPT `7daa92df69002dbb5b061392eccc1caf1a8a07ad`: safer boat choices, retaliation, runaway-leader pressure, naval interception, and regression tests.
- ADOPT `c783e13d5f190cf2ce77a792d7d177a49dc2b505`: 1% beachhead boats and early Nation economy, with tests.
- ADOPT `34a8fe72308fe2768ae4d3cb61c6733c1831c2bd`: avoid duplicate and low-value nuclear strikes, with tests.
- SKIP unrelated upstream snapshot/restore additions encountered in cherry-pick conflicts; keep local-only runtime unchanged. Do not reinstate the removed NationsWorld replay fixture.
- DEFER `fac309acc80359702ce0996372ac99e5d9d8dd3f` (large `packages/engine` refactor), onboarding overlay/tutorial (requires engine/UI port and local-entry-point review), and new maps (require asset/route/license checks). These are separate future upgrades, not included in this release.
- Focused verification: `npx tsc --noEmit` passed; `npx vitest run Nation --reporter=dot` passed 18 files / 228 tests. Full Windows `npm test` is not a reliable Linux shell-script gate because `tests/UpdateFlagLatest.test.ts` requires `jq`; Linux CI remains mandatory before merge/deploy.
- Preserve local no-account/no-multiplayer behavior, third-party asset audit, same-origin runtime, `/games/realmspan/` base path, and QuestHub Bridge contract.

## 2026-11-29 local play and Help

Selectively ported changes from OpenFront v0.36.0–v0.36.9 to the
Realmspan single-player fork:

- #6309, `a26f6ff52e5cdb3bca14617d08c101d6c25d2888`: keep the Troubleshooting label readable on short or narrow screens and show keyboard shortcuts on touch devices when a keyboard is used.
- #6318, `a0abccc9d94b8ea336e9c210a0199dcd7bba9890`: make room for the Solo map picker by shrinking the start footer on short viewports.
- #6445, `360d1f652e62ad1de0c95bd2a810c061d73ec8a6`: keep mouse clicks on the in-game leaderboard from trapping the Space key while retaining keyboard access to the control.
- #6307, `25657f6aaab30332e1531c86b8dd35d1437cf1ea`: clear the targeting preview for atom bombs, hydrogen bombs and MIRVs when the player has no missile silo.

Realmspan also restores local modal routing for the direct `#modal=help`
entry and browser navigation between local pages. Guided tutorial and solo
matches still start through the local single-player bootstrap.

The upstream engine migration, new maps and music, account-backed saves,
replays, online systems, and shop changes were not included. This update
introduces no new assets, npm dependencies, or network destinations.

## 2026-11-29 bulk building and Solo options

- #5314, `ced7b1884a3947d9008cd7535673abe3d0bcf4b1`: repeat a build hotkey to cycle one, five, ten, then five more at a time through fifty. The Build Scroll Modifier defaults to Left Alt and adjusts by one per wheel action. The existing limit, gold checks and eligible structure/Atom Bomb targets govern the transaction.
- #6303, `0b9e565e1c9b5262aea202c0925d8c71c44ccda1`, and #6250, `48d528a62f2134e52839c4398d4c644a27458d39`: block changes during a confirmed pause and expose the optional hotkey-cycle preference in Gameplay settings.
- #5890, `1cf16d173d7c235aa9f48f3b0aefec79c9405e19`, and #6281, `024dd6d756a454419b1196ef721f1932a61acdb9`: save, load and delete named Solo settings in this browser from the Solo header. Presets store local match setup.
- #6121, `6e6199e8aa16a3b03945b71f5450d43f525541b2`: adapt the custom victory land share to Solo, 10.0–99.9%, default 80%, with Overtime starting from the configured share. Local messages carry the optional setting.
- #6550, `422656977c3b66a3c5682218ce6bb47d7c4eef70`: collapse advanced Solo settings while keeping the map, difficulty and mode directly accessible.
- #6227, `a3281b74945eb35368b3fc084972e964f9609c9b`: roll a random name from the local home page, with an Anon or Tribe style preference.
- #6295, `394e150dbdf6ff8c1f4899358de2bf4bada85922`: allow path search to find routes through doubled-back rivers. Regenerated the one affected Giant World trade scenario after measuring the new routes.

The release adds code, tests and English labels. Source maps, images, audio, fonts, models and npm dependencies retain their existing provenance.

## 2026-12-01 island target search

OpenFront PR #6594, source commit `f12731759cdc7ad812bd0b0be153707359d3185b`, limits island reachability checks to the 20 nearest eligible players and uses stable counting sort by column for border tile lists of 1,024 or more. The island search change lives in the fork's `AiAttackBehavior`.

A blockaded nation can now skip a reachable opponent ranked below the first 20. The port uses OpenFront code and tests under the existing AGPLv3 and Section 7 terms. The release's Source link identifies the exact modified fork revision. [Original change and regression cases](https://github.com/openfrontio/OpenFrontIO/commit/f12731759cdc7ad812bd0b0be153707359d3185b)

## 2026-12-22 Realmspan Solo strategy and HUD update

Based on [OpenFront v0.38.3](https://github.com/openfrontio/OpenFrontIO/tree/0fa969729af9571dd620aa9e5018b37f72a46063). The port uses the existing local entry point and worker. The exact source of this modified edition is linked in the game.

- The Solo HUD uses the release's troop and gold meters, build bar, attack rows, notifications, alliance cards, in-match standings, column and row controls, and graphics preferences for scale, motion and opacity. The launcher uses the existing World thumbnail. Local controls, the six-step guided tutorial, stored names and presets remain available. The in-game standings are per match.
- Nations now weigh territorial pressure, island targets, reserves, incoming missiles and defensive coverage. The port adapts the separate tribe and nation AI to the original engine and retains its local tutorial exception. It integrates the factory train curve, the silo departure schedule and arrival-based targeting, attack embargo handling, build and donation checks, and rejection of empty boats. Updated deterministic economy fixtures reflect these rules.
- Scope excludes upstream accounts, ads, premium features, matchmaking, scenario services, new map data, cloud saves and the replay snapshot system. The remote services and commercial client are outside this build.
- The 14 additional SVGs in resources/images and English interface labels come from that same release under LICENSE-ASSETS. The code and asset license texts match the fork. No package, font, audio, model, external service or proprietary resource is added. See NOTICE.md and docs/THIRD_PARTY_LICENSES.md.
