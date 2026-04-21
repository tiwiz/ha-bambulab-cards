import { PRINT_STATUS_CARD_EDITOR_NAME } from "./const";
import { MANUFACTURER, PRINTER_MODELS } from "../../const";
import { customElement, state } from "lit/decorators.js";
import { LitElement, html } from "lit";

const filterCombinations = PRINTER_MODELS.map((model) => ({
  manufacturer: MANUFACTURER,
  model: model,
}));

@customElement(PRINT_STATUS_CARD_EDITOR_NAME)
export class ElegooPrintStatusCardEditor extends LitElement {
  @state() private _config?: any;
  @state() private hass: any;

  public setConfig(config): void {
    this._config = config;
  }

  _buildSchema() {
    const schema = [
      {
        name: "printer",
        label: "Printer",
        selector: { device: { filter: filterCombinations } },
      },
    ];

    return schema;
  }

  _handleValueChanged(ev) {
    const messageEvent = new CustomEvent("config-changed", {
      detail: { config: ev.detail.value },
      bubbles: true,
      composed: true,
    });
    this.dispatchEvent(messageEvent);
  }

  render() {
    const schema = this._buildSchema();
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${schema}
        .computeLabel=${(s: any) => s.label}
        @value-changed=${this._handleValueChanged}
      ></ha-form>
    `;
  }
}
