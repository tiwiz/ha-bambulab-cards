import { provide } from "@lit/context";
import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { PRINTER_MODELS_ELEGOO } from "~/const";
import { MANUFACTURER_ELEGOO } from "~/const";
import { entitiesContext, hassContext } from "~/utils/context";
import * as helpers from "~/utils/helpers";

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

@customElement("elegoo-entity-provider")
export class ElegooEntityProvider extends LitElement {
  @property({ type: String }) public _device_id: string | undefined;
  @property({ type: Object })
  public _customEntities!: { [key: string]: string } | Object;

  @state() public _hass?: any;

  @state() public _deviceEntities!: { [key: string]: helpers.Entity } | Object;

  @provide({ context: hassContext })
  @state()
  public _hass_provided;

  @provide({ context: entitiesContext })
  @state()
  public _deviceEntitiesProvided;

  set hass(hass) {
    if (this._hass) {
      this._hass = hass;
      this._hass_provided = hass;
      return;
    }

    this._hass = hass;
    this._hass_provided = hass;

    if (this._device_id == "MOCK") {
      Object.keys(this._hass.devices).forEach((key) => {
        const device = this._hass.devices[key];
        if (device.manufacturer == MANUFACTURER_ELEGOO) {
          if (PRINTER_MODELS_ELEGOO.includes(device.model)) {
            this._device_id = key;
          }
        }
      });
    }

    this._deviceEntities = helpers.getElegooDeviceEntities(hass, this._device_id, ELOGOO_ENTITIES);
    this._deviceEntitiesProvided = this._deviceEntities;

    if (this._customEntities) {
      for (const [key, entityId] of Object.entries(this._customEntities)) {
        if (entityId && this._hass.states[entityId]) {
          this._deviceEntities[key] = this._hass.states[entityId];
        }
      }
    }
  }

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "elegoo-entity-provider": ElegooEntityProvider;
  }
}

export default ElegooEntityProvider;
