import { html, LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";
import { assetUrl } from "../../core/AssetUrls";
import { UserSettings } from "../../core/game/UserSettings";
import {
  attributionUrl,
  GAME_TITLE,
  getLocalPlayerName,
  licensesUrl,
  ONLINE_PLAY_URL,
  setLocalPlayerName,
  sourceCodeUrl,
  UPSTREAM_BASELINE_SHA,
  upstreamBaselineUrl,
} from "../LocalFork";
import { generateRandomPlayerName } from "../PlayerName";

@customElement("play-page")
export class PlayPage extends LitElement {
  @state() private playerName = "Player";
  private readonly userSettings = new UserSettings();

  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.playerName = getLocalPlayerName();
  }

  private showPage(pageId: string) {
    window.showPage?.(pageId);
  }

  private updatePlayerName(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    this.playerName = setLocalPlayerName(input.value);
    input.value = this.playerName;
  }

  private randomizePlayerName() {
    this.playerName = setLocalPlayerName(
      generateRandomPlayerName(
        this.userSettings.randomNameStyle(),
        this.playerName,
      ),
    );
  }

  render() {
    const attribution = attributionUrl();
    const license = licensesUrl();
    const source = sourceCodeUrl();
    const upstream = upstreamBaselineUrl();

    return html`
      <section
        id="page-play"
        class="realm-home relative mx-auto flex w-full flex-1 flex-col justify-center text-white"
      >
        <button
          id="hamburger-btn"
          class="absolute z-10 left-4 top-4 rounded-lg border border-white/15 bg-black/25 px-3 py-2 text-lg text-white lg:hidden"
          aria-label="Open navigation"
          aria-expanded="false"
        >
          ☰
        </button>
        <div class="realm-globe" aria-hidden="true">
          <div
            class="realm-world"
            style=${"background-image:url('" +
            assetUrl("maps/world/thumbnail.webp") +
            "')"}
          ></div>
          <svg viewBox="0 0 500 500" fill="none">
            <circle
              cx="250"
              cy="250"
              r="237"
              stroke="#75caed"
              stroke-opacity=".45"
              stroke-width="8"
              stroke-dasharray="1 11.41"
            />
            <circle
              cx="250"
              cy="250"
              r="246"
              stroke="#79d1fa"
              stroke-opacity=".22"
            />
            <g
              stroke="white"
              stroke-opacity=".22"
              transform="rotate(-14 250 250)"
            >
              <ellipse cx="250" cy="250" rx="102" ry="218" />
              <ellipse cx="250" cy="250" rx="185" ry="218" />
              <path
                d="M32 250h436M57 149Q250 194 443 149M57 351Q250 306 443 351M250 32v436"
              />
            </g>
            <path
              d="M89 197Q177 63 260 147Q389 79 401 248Q330 410 269 328"
              stroke="#061b3b"
              stroke-width="4"
              opacity=".32"
            />
            <path
              d="M89 197Q177 63 260 147Q389 79 401 248Q330 410 269 328"
              stroke="#fff8c6"
              stroke-width="2.3"
              stroke-dasharray="6 5"
            />
            ${[
              [89, 197, "#59eaff"],
              [260, 147, "#ffd256"],
              [401, 248, "#fc8261"],
              [269, 328, "#59eaff"],
            ].map(
              ([x, y, c]) =>
                html`<svg
                  x=${Number(x) - 18}
                  y=${Number(y) - 18}
                  width="36"
                  height="36"
                  viewBox="-18 -18 36 36"
                >
                  <circle r="16" fill="#03172b" opacity=".22" stroke="white" />
                  <circle r="10" fill="#09253e" stroke=${c} stroke-width="2" />
                  <path d="M0 -6L5 0 0 6 -5 0Z" fill=${c} />
                </svg>`,
            )}
          </svg>
        </div>
        <div class="realm-command">
          <p class="realm-edition">Local single-player edition</p>
          <h1>${GAME_TITLE}</h1>
          <p class="realm-intro">
            Claim territory, build an economy and outmaneuver rival nations.
          </p>

          <div
            class="flex w-full flex-col gap-2 text-left text-sm text-white/75"
          >
            <label for="realmspan-player-name">Player name</label>
            <div class="flex gap-2">
              <input
                id="realmspan-player-name"
                class="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-4 py-3 text-white outline-none focus:border-sky-400"
                maxlength="20"
                .value=${this.playerName}
                @change=${this.updatePlayerName}
                autocomplete="off"
              />
              <button
                type="button"
                class="rounded-lg border border-white/15 bg-white/5 px-3 font-semibold text-white transition hover:bg-white/10"
                @click=${this.randomizePlayerName}
                data-i18n="username.random_name"
              >
                Random name
              </button>
            </div>
          </div>

          <div class="realm-actions grid grid-cols-2 gap-3">
            <button
              class="rounded-lg bg-sky-400 px-3 py-3 text-lg font-black text-slate-950 transition hover:bg-sky-300"
              @click=${() => this.showPage("page-single-player")}
            >
              Play Solo
            </button>
            <button
              class="rounded-lg border border-sky-400/50 bg-sky-400/10 px-2 py-3 text-base font-black text-sky-100 transition hover:bg-sky-400/20"
              @click=${() =>
                document.dispatchEvent(new CustomEvent("start-tutorial"))}
            >
              Guided Tutorial
            </button>
          </div>
          <p class="text-sm text-sky-100/70">
            <a
              class="font-bold text-sky-300 hover:underline"
              href=${ONLINE_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              >Play Online</a
            >
            ↗ Online multiplayer is provided externally via CrazyGames.
          </p>
          <p class="text-xs text-white/60">
            Modified, unofficial version based on OpenFront.
          </p>
          <div
            class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/65"
          >
            <button
              class="hover:text-white"
              @click=${() => this.showPage("page-settings")}
            >
              Settings
            </button>
            <button
              class="hover:text-white"
              @click=${() => this.showPage("page-help")}
            >
              Help / Controls
            </button>
            <a
              class="hover:text-white"
              href=${attribution}
              target="_blank"
              rel="noopener noreferrer"
            >
              Attribution
            </a>
            <a
              class="hover:text-white"
              href=${source}
              target="_blank"
              rel="noopener noreferrer"
            >
              Source Code
            </a>
            <a
              class="hover:text-white"
              href=${license}
              target="_blank"
              rel="noopener noreferrer"
            >
              Licenses
            </a>
            <a
              class="hover:text-white"
              href=${upstream}
              target="_blank"
              rel="noopener noreferrer"
            >
              Upstream ${UPSTREAM_BASELINE_SHA.slice(0, 12)}
            </a>
          </div>
        </div>
      </section>
    `;
  }
}
