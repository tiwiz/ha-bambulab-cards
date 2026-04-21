# Elegoo Cards for Home Assistant

Custom cards for Elegoo 3D printers in Home Assistant.

## Supported Printers

- **SDCP Protocol (Mars/Saturn)**: Mars 5, Mars 5 Ultra, Mars 4, Mars 4 Ultra, Saturn 4, Saturn 4 Ultra, Saturn 3, Saturn 3 Ultra, Saturn 2
- **CC2 FDM Printers**: Centauri Carbon, Centauri Carbon 2, Elegoo Cura

## Features

- Print preview/cover image
- Print progress with layer info and remaining time
- Bed and nozzle temperatures
- Pause/Resume and Stop controls
- Video feed toggle (when camera is available)

## Installation

### Via HACS

1. Open Home Assistant
2. Go to **HACS → Repositories**
3. Click **Add custom repository**
4. Enter this repository URL
5. Set category: **Plugin**
6. Click **Add**
7. Restart Home Assistant

### Manual Installation

1. Copy `ha-elegoo-cards.js` from the `dist` folder to your Home Assistant's `www` folder
2. Add to `configuration.yaml`:
   ```yaml
   frontend:
     extra_module_url:
       - /local/ha-elegoo-cards.js
   ```
3. Restart Home Assistant

## Usage

Add the card to your dashboard:

```yaml
type: ha-elegoo-print_status-card
printer: <device_id>
```

## Requirements

- [Elegoo Printer Home Assistant Integration](https://github.com/danielcherubini/elegoo-homeassistant)

## License

MIT License
