/**
 * Seasonal & Weather Configuration for the 3D Studio Desk
 * --------------------------------------------------------------------------
 * Controls seasonal "anik-anik" decorations and future weather/sky states.
 * Right now (Sept-Dec, Philippine "-ber" months), it activates "christmas":
 *   - Warm window fairy lights garland
 *   - Hanging Filipino Capiz parol (star lantern)
 *   - Evergreen sprig with red berries on the windowsill
 *
 * Set `SEASON_OVERRIDE` to a specific season to preview or pin it manually,
 * or wire future live weather API data into `getActiveStudioSeason()`.
 */
export type StudioSeason = "christmas" | "summer" | "rainy" | "default";

export const SEASON_OVERRIDE: StudioSeason | null = null;

export function getActiveStudioSeason(date: Date = new Date()): StudioSeason {
  if (SEASON_OVERRIDE) return SEASON_OVERRIDE;

  const month = date.getMonth(); // 0 = Jan ... 11 = Dec
  if (month >= 8) return "christmas"; // Sept - Dec (Philippine -ber months)
  if (month >= 2 && month <= 4) return "summer"; // Mar - May
  if (month >= 5 && month <= 7) return "rainy"; // Jun - Aug (Habagat)
  return "default"; // Jan - Feb
}
