import * as helpers from "../../../utils/helpers";
import { customElement, property, state } from "lit/decorators.js";
import { html, LitElement, nothing } from "lit";
import styles from "./elegoo-screen-styles";

const ELOGOO_ENTITIES = [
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
  "z_height",
  "print_speed",
];

@customElement("elegoo-screen-card")
export class ElegooScreenCard extends LitElement {
  @property() public coverImage;
  @property() public _device_id;
  @property() public _hass: any;
  @property({ type: Object }) public _deviceEntities: any;
  @state() private showVideoFeed = false;

  static styles = styles;

  firstUpdated(changedProperties): Promise<void> {
    super.firstUpdated(changedProperties);
  }

  updated(changedProperties) {
    if (changedProperties.has("coverImage")) {
      this.requestUpdate();
    }
  }

  #state(key: string) {
    if (!this._deviceEntities || !this._deviceEntities[key]) return undefined;
    return helpers.getEntityState(this._hass, this._deviceEntities[key]);
  }

  #formattedState(key: string) {
    if (!this._deviceEntities || !this._deviceEntities[key]) return "--";
    return helpers.getFormattedEntityState(this._hass, this._deviceEntities[key].entity_id);
  }

  #getPrintStatus() {
    const stateKey = this._deviceEntities && this._deviceEntities["state"];
    if (!stateKey) return "Unknown";
    return this.#formattedState("state");
  }

  #calculateProgress() {
    const progress = this.#state("print_progress");
    if (!progress || progress === "unknown" || progress === "unavailable") {
      return "0%";
    }
    return `${progress}%`;
  }

  #getLayerInfo() {
    const currentLayer = this.#state("current_layer");
    const totalLayers = this.#state("total_layers");
    if (!currentLayer || !totalLayers) return "--";
    return `${currentLayer}/${totalLayers}`;
  }

  #getRemainingTime() {
    const remainingTime = this._deviceEntities && this._deviceEntities["remaining_time"];
    if (!remainingTime) return "--";
    return helpers.getFormattedTime(this._hass, remainingTime.entity_id);
  }

  #getBedTemp() {
    const bedTemp = this._deviceEntities && this._deviceEntities["bed_temperature"];
    if (!bedTemp) return "--";
    return this.#formattedState("bed_temperature");
  }

  #getNozzleTemp() {
    const nozzleTemp = this._deviceEntities && this._deviceEntities["nozzle_temperature"];
    if (!nozzleTemp) return "--";
    return this.#formattedState("nozzle_temperature");
  }

  #toggleVideoFeed() {
    this.showVideoFeed = !this.showVideoFeed;
    this.dispatchEvent(
      new CustomEvent("video-toggled", {
        detail: { value: this.showVideoFeed },
        bubbles: true,
        composed: true,
      })
    );
  }

  #clickEntity(key: string) {
    if (!this._deviceEntities || !this._deviceEntities[key]) return;
    helpers.showEntityMoreInfo(this, this._deviceEntities[key]);
  }

  #clickButton(key: string) {
    if (!this._deviceEntities || !this._deviceEntities[key]) return;
    helpers.clickButton(this._hass, this._deviceEntities[key]);
  }

  #isButtonDisabled(key: string): boolean {
    if (!this._deviceEntities || !this._deviceEntities[key]) return true;
    return helpers.isEntityUnavailable(this._hass, this._deviceEntities[key]);
  }

  render() {
    const printStatus = this.#getPrintStatus();
    const isPrinting = printStatus === "printing" || printStatus === "Printing";

    return html`
      <ha-card class="ha-elegoo-ssc">
        <div class="ha-elegoo-ssc-screen-container">
          ${this.#renderPreview(printStatus)} ${this.#renderProgress(printStatus)}
          ${this.#renderSensors()} ${this.#renderControls(isPrinting)}
        </div>
      </ha-card>
    `;
  }

  #renderPreview(printStatus: string) {
    let videoHtml: any = nothing;

    if (
      this._deviceEntities &&
      this._deviceEntities["camera"] &&
      !helpers.isEntityUnavailable(this._hass, this._deviceEntities["camera"])
    ) {
      videoHtml = html`
        <ha-camera-stream
          .hass=${this._hass}
          .stateObj=${this._hass.states[this._deviceEntities["camera"].entity_id]}
        >
        </ha-camera-stream>
      `;
    }

    const hasCoverImage =
      this._deviceEntities &&
      this._deviceEntities["cover_image"] &&
      !helpers.isEntityUnavailable(this._hass, this._deviceEntities["cover_image"]);

    return html`
      <div class="ha-elegoo-ssc-preview">
        ${hasCoverImage || this.showVideoFeed
          ? html`
              <button
                class="video-toggle-button"
                @click="${this.#toggleVideoFeed}"
                title="${this.showVideoFeed ? "Show cover image" : "Show video feed"}"
              >
                <ha-icon icon="${this.showVideoFeed ? "mdi:camera" : "mdi:video"}"></ha-icon>
              </button>
            `
          : nothing}
        ${this.showVideoFeed && videoHtml
          ? videoHtml
          : html`
              ${hasCoverImage
                ? html` <img src="${this.coverImage}" alt="Print Preview" /> `
                : html`
                    <div
                      style="height: 200px; display: flex; align-items: center; justify-content: center; color: #666;"
                    >
                      <ha-icon icon="mdi:printer-3d" style="font-size: 64px;"></ha-icon>
                    </div>
                  `}
            `}
      </div>
    `;
  }

  #renderProgress(printStatus: string) {
    if (printStatus !== "printing" && printStatus !== "Printing") {
      return html`
        <div class="ha-elegoo-ssc-status-bar">
          <span>Status: ${printStatus}</span>
        </div>
      `;
    }

    return html`
      <div class="ha-elegoo-ssc-progress-container">
        <div class="ha-elegoo-ssc-progress-bar">
          <div class="ha-elegoo-ssc-progress" style="width: ${this.#calculateProgress()}"></div>
        </div>
        <div class="ha-elegoo-ssc-status-bar">
          <span>${this.#getLayerInfo()}</span>
          <span>${this.#calculateProgress()}</span>
          <span>-${this.#getRemainingTime()}</span>
        </div>
      </div>
    `;
  }

  #renderSensors() {
    return html`
      <div class="ha-elegoo-ssc-sensors">
        <div class="ha-elegoo-ssc-sensor" @click="${() => this.#clickEntity("bed_temperature")}">
          <div class="ha-elegoo-ssc-sensor-label">Bed</div>
          <div class="ha-elegoo-ssc-sensor-value">${this.#getBedTemp()}</div>
        </div>
        <div class="ha-elegoo-ssc-sensor" @click="${() => this.#clickEntity("nozzle_temperature")}">
          <div class="ha-elegoo-ssc-sensor-label">Nozzle</div>
          <div class="ha-elegoo-ssc-sensor-value">${this.#getNozzleTemp()}</div>
        </div>
      </div>
    `;
  }

  #renderControls(isPrinting: boolean) {
    const pauseDisabled = this.#isButtonDisabled("pause");
    const resumeDisabled = this.#isButtonDisabled("resume");
    const stopDisabled = this.#isButtonDisabled("stop");

    return html`
      <div class="ha-elegoo-ssc-controls">
        <button
          class="ha-elegoo-ssc-control-button"
          ?disabled="${pauseDisabled && resumeDisabled}"
          @click="${() => this.#clickButton(isPrinting ? "pause" : "resume")}"
        >
          <ha-icon icon="${isPrinting ? "mdi:pause" : "mdi:play"}"></ha-icon>
          ${isPrinting ? "Pause" : "Resume"}
        </button>
        <button
          class="ha-elegoo-ssc-control-button"
          ?disabled="${stopDisabled}"
          style="${stopDisabled ? "" : "background: #f44336;"}"
          @click="${() => this.#clickButton("stop")}"
        >
          <ha-icon icon="mdi:stop"></ha-icon>
          Stop
        </button>
      </div>
    `;
  }
}
