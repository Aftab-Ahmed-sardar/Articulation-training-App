/**
 * Mobile app environment — API on your Mac (same Wi‑Fi as the phone).
 *
 * Update MAC_LAN_IP when your Mac Wi‑Fi IP changes:
 *   ipconfig getifaddr en0
 *
 * Health: http://192.168.1.101:3000/api/v1/health
 *
 * Android emulator only: use '10.0.2.2' instead of MAC_LAN_IP.
 * iOS Simulator only: use '127.0.0.1' instead of MAC_LAN_IP.
 */
import { Platform } from 'react-native';

/** Current Mac Wi‑Fi IP (physical phone / tablet on same router). */
const MAC_LAN_IP = '192.168.1.101';

/**
 * true  = real device on same Wi‑Fi (uses MAC_LAN_IP)
 * false = emulator/simulator defaults
 */
const USE_PHYSICAL_DEVICE = true;

const HOST = USE_PHYSICAL_DEVICE
  ? MAC_LAN_IP
  : Platform.OS === 'android'
    ? '10.0.2.2'
    : '127.0.0.1';

export const config = {
  apiBaseUrl: `http://${HOST}:3000/api/v1`,
  mediaBaseUrl: `http://${HOST}:3000`,
  socketUrl: `http://${HOST}:3000`,
} as const;
