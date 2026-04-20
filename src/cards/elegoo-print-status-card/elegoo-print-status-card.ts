import * as helpers from "../../utils/helpers";

import { customElement, state } from "lit/decorators.js";
import { html, PropertyValues } from "lit";
import { provide, consume } from "@lit/context";
import styles from "./card.styles";

import { PRINT_STATUS_CARD_EDITOR_NAME, PRINT_STATUS_CARD_NAME } from "./const";
import { registerCustomCard } from "../../utils/custom-cards";
import { entitiesContext, hassContext } from "../../utils/context";

import "./elegoo-screen/elegoo-screen-card";
import ElegooEntityProvider from "../shared-components/elegoo-entity-provider";

registerCustomCard({
  type: PRINT_STATUS_CARD_NAME,
  name: "Elegoo Print Status Card",
  description: "Graphical status card for Elegoo Printers",
});

@customElement(PRINT_STATUS_CARD_NAME)
export class ElegooPrintStatusCard extends ElegooEntityProvider {
  static styles = styles;

  @state() private _coverImageUrl: string | undefined;

  private _storageKey: string = "";

  @provide({ context: hassContext })
  @state()
  public _hass;

  @provide({ context: entitiesContext })
  @state()
  public _deviceEntities;

  private _default_to_camera: boolean = false;

  constructor() {
    super();
    this._storageKey = `${PRINT_STATUS_CARD_NAME}`;
  }

  public static async getConfigElement() {
    await import("./elegoo-print-status-card-editor");
    return document.createElement(PRINT_STATUS_CARD_EDITOR_NAME);
  }

  static getStubConfig() {
    return {
      printer: "MOCK",
    };
  }

  public getLayoutOptions() {
    return {};
  }

  set hass(hass) {
    const firstTime = hass && !this._hass;
    super.hass = hass;
    if (firstTime) {
      this._initializeModelAndUX();
    }
  }

  setConfig(config) {
    if (!config.printer) {
      throw new Error("You need to select a Printer");
    }

    this._storageKey = `${PRINT_STATUS_CARD_NAME}-${config.printer}`;
    this._loadState();
    this._device_id = config.printer;
    this._customEntities = {};
  }

  _loadState() {
    const raw = localStorage.getItem(this._storageKey);
    if (!raw) return;

    try {
      const state = JSON.parse(raw);
      this._default_to_camera = state.show_video ?? false;
    } catch (err) {
      console.warn("Failed to load card state:", err);
    }
  }

  _saveState() {
    const state = {
      show_video: this._default_to_camera,
    };

    localStorage.setItem(this._storageKey, JSON.stringify(state));
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    this.requestUpdate();
  }

  updated(changedProperties) {
    super.updated(changedProperties);

    if (changedProperties.has("_hass") && this._deviceEntities) {
      this._coverImageUrl = helpers.getImageUrl(this._hass, this._deviceEntities["cover_image"]);
    }
  }

  connectedCallback() {
    super.connectedCallback();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
  }

  render() {
    return html`
      <elegoo-screen-card
        .coverImage=${this._coverImageUrl}
        .showVideoFeed=${this._default_to_camera}
        ._device_id=${this._device_id}
        ._hass=${this._hass}
        ._deviceEntities=${this._deviceEntities}
        @video-toggled=${this._onVideoToggled}
      ></elegoo-screen-card>
    `;
  }

  private _onVideoToggled(ev) {
    this._default_to_camera = ev.detail.value;
    this._saveState();
  }

  private _initializeModelAndUX() {
    // Elegoo models don't need UX mapping like Bambu
  }
}
