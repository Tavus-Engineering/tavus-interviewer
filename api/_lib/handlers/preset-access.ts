import presets from "../../../config/presets.config.json";

export function configuredPersona(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]+$/.test(value) && presets.presets.some((preset) => preset.persona_id === value);
}

export function configuredSelection(persona: unknown, face: unknown): boolean {
  return configuredPersona(persona) && presets.presets.some((preset) =>
    preset.persona_id === persona && (face == null || face === preset.replica_id),
  );
}
