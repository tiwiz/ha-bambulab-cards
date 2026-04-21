import * as helpers from "../../utils/helpers";

import { customElement, state } from "lit/decorators.js";
import { html, PropertyValues, LitElement } from "lit";
import { provide } from "@lit/context";
import styles from "./card.styles";

import { PRINT_STATUS_CARD_EDITOR_NAME, PRINT_STATUS_CARD_NAME } from "./const";
import { registerCustomCard } from "../../utils/custom-cards";
import { entitiesContext, hassContext } from "../../utils/context";

import "./elegoo-screen/elegoo-screen-card";

registerCustomCard({
  type: PRINT_STATUS_CARD_NAME,
  name: "Elegoo Print Status Card",
  description: "Status card for Elegoo Printers",
});

@customElement(PRINT_STATUS_CARD_NAME)
export class ElegooPrintStatusCard extends LitElement {
  static styles = styles;

  @state() private _coverImageUrl: string | undefined;
  @state() private _deviceEntities: { [key: string]: any } = {};
  @state() private _hass: any;

  private _device_id: string | undefined;
  private _customEntities: { [key: string]: string } = {};
  private _storageKey: string = "";
  private _default_to_camera: boolean = false;

  @provide({ context: hassContext })
  @state()
  public hassCtx: any;

  @provide({ context: entitiesContext })
  @state()
  public deviceEntitiesCtx: any;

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

  set hass(hass: any) {
    const firstTime = hass && !this._hass;
    this._hass = hass;
    this.hassCtx = hass;

    if (firstTime) {
      this._initializeDevice();
    }
  }

  setConfig(config: any) {
    if (!config.printer) {
      throw new Error("You need to select a Printer");
    }

    this._storageKey = `${PRINT_STATUS_CARD_NAME}-${config.printer}`;
    this._loadState();
    this._device_id = config.printer;
    this._customEntities = config.customEntities || {};

    if (this._hass) {
      this._initializeDevice();
    }
  }

  private _initializeDevice() {
    if (!this._device_id && this._hass) {
      const devices = this._hass.devices;
      for (const deviceId in devices) {
        const device = devices[deviceId];
        if (device.manufacturer === "Elegoo") {
          this._device_id = deviceId;
          break;
        }
      }
    }

    if (this._device_id) {
      const entityList = [
        "state",
        "print_progress",
        "cover_image",
        "bed_temperature",
        "nozzle_temperature",
        "current_layer",
        "total_layers",
        "remaining_time",
        "pause",
        "resume",
        "stop",
        "camera",
      ];
      this._deviceEntities = helpers.getElegooDeviceEntities(
        this._hass,
        this._device_id,
        entityList
      );
      this.deviceEntitiesCtx = this._deviceEntities;

      for (const [key, entityId] of Object.entries(this._customEntities)) {
        if (entityId && this._hass.states[entityId]) {
          this._deviceEntities[key] = this._hass.states[entityId];
        }
      }
    }
  }

  private _loadState() {
    const raw = localStorage.getItem(this._storageKey);
    if (!raw) return;

    try {
      const state = JSON.parse(raw);
      this._default_to_camera = state.show_video ?? false;
    } catch (err) {
      console.warn("Failed to load card state:", err);
    }
  }

  private _saveState() {
    const state = {
      show_video: this._default_to_camera,
    };

    localStorage.setItem(this._storageKey, JSON.stringify(state));
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    // Card is ready
  }

  updated(changedProperties: PropertyValues) {
    super.updated(changedProperties);

    if (changedProperties.has("_hass") && this._deviceEntities) {
      this._coverImageUrl = helpers.getImageUrl(this._hass, this._deviceEntities["cover_image"]);
    }
  }

  private _onVideoToggled(ev: any) {
    this._default_to_camera = ev.detail.value;
    this._saveState();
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
}
