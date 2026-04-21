import { css } from "lit";

export default css`
  :host {
    display: block;
  }

  .ha-elegoo-ssc {
    display: block;
    padding: 16px;
    background: var(--card-background-color, #fff);
    border-radius: var(--card-border-radius, 12px);
  }

  .ha-elegoo-ssc-screen-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .ha-elegoo-ssc-preview {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    background: #1a1a1a;
  }

  .ha-elegoo-ssc-preview img {
    width: 100%;
    display: block;
    object-fit: contain;
  }

  .ha-elegoo-ssc-progress-container {
    margin-top: 12px;
  }

  .ha-elegoo-ssc-progress-bar {
    height: 8px;
    background: #333;
    border-radius: 4px;
    overflow: hidden;
  }

  .ha-elegoo-ssc-progress {
    height: 100%;
    background: #4caf50;
    border-radius: 4px;
    transition: width 0.3s ease;
  }

  .ha-elegoo-ssc-status-bar {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    font-size: 14px;
    color: var(--secondary-text-color, #888);
  }

  .ha-elegoo-ssc-controls {
    display: flex;
    gap: 8px;
    margin-top: 12px;
  }

  .ha-elegoo-ssc-control-button {
    flex: 1;
    padding: 12px;
    border: none;
    border-radius: 8px;
    background: var(--primary-color, #666);
    color: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 14px;
  }

  .ha-elegoo-ssc-control-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .ha-elegoo-ssc-sensors {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    margin-top: 12px;
  }

  .ha-elegoo-ssc-sensor {
    padding: 8px;
    background: var(--secondary-background-color, #f5f5f5);
    border-radius: 6px;
    text-align: center;
    cursor: pointer;
  }

  .ha-elegoo-ssc-sensor:hover {
    background: var(--secondary-background-color, #e0e0e0);
  }

  .ha-elegoo-ssc-sensor-label {
    color: var(--secondary-text-color, #888);
    font-size: 10px;
    text-transform: uppercase;
    display: block;
  }

  .ha-elegoo-ssc-sensor-value {
    font-size: 16px;
    font-weight: bold;
    display: block;
  }

  .video-toggle-button {
    position: absolute;
    top: 8px;
    right: 8px;
    background: rgba(0, 0, 0, 0.6);
    border: none;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: white;
    z-index: 1;
  }

  .video-toggle-button:hover {
    background: rgba(0, 0, 0, 0.8);
  }
`;
