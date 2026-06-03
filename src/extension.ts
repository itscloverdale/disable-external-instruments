import { initialize, type ActivationContext } from "@ableton-extensions/sdk";

const EXTERNAL_INSTRUMENT = "Ext. Instrument";
const DEVICE_ON_PARAM = "Device On";

export function activate(activation: ActivationContext) {
  const context = initialize(activation, "1.0.0");

  async function setAllExternalInstruments(enabled: boolean): Promise<void> {
    const song = context.application.song;
    const allTracks = [...song.tracks, ...song.returnTracks];

    const targetParams = allTracks.flatMap((track) =>
      track.devices
        .filter((device) => device.name === EXTERNAL_INSTRUMENT)
        .flatMap((device) => {
          const param = device.parameters.find((p) => p.name === DEVICE_ON_PARAM);
          if (!param) {
            // Log available param names so we can correct the constant above if needed
            console.warn(
              `"${DEVICE_ON_PARAM}" not found on External Instrument in track "${track.name}". ` +
                `Available parameters: ${device.parameters.map((p) => p.name).join(", ")}`,
            );
            return [];
          }
          return [param];
        }),
    );

    if (targetParams.length === 0) {
      console.log("No External Instruments found in this project.");
      return;
    }

    await context.withinTransaction(() =>
      Promise.all(targetParams.map((p) => p.setValue(enabled ? 1 : 0))),
    );

    console.log(
      `${enabled ? "Enabled" : "Disabled"} ${targetParams.length} External Instrument(s).`,
    );
  }

  context.commands.registerCommand("ext-instruments.disable", () => {
    setAllExternalInstruments(false).catch((err: unknown) => {
      console.error("Failed to disable External Instruments:", err);
    });
  });

  context.commands.registerCommand("ext-instruments.enable", () => {
    setAllExternalInstruments(true).catch((err: unknown) => {
      console.error("Failed to enable External Instruments:", err);
    });
  });

  // Register context menu items on MidiTrack, AudioTrack, and Scene
  // so the action is reachable with a right-click from anywhere in the project
  void context.ui.registerContextMenuAction(
    "MidiTrack",
    "Disable All",
    "ext-instruments.disable",
  );
  void context.ui.registerContextMenuAction(
    "AudioTrack",
    "Disable All",
    "ext-instruments.disable",
  );
  void context.ui.registerContextMenuAction(
    "Scene",
    "Disable All",
    "ext-instruments.disable",
  );
  void context.ui.registerContextMenuAction(
    "MidiTrack",
    "Enable All",
    "ext-instruments.enable",
  );
  void context.ui.registerContextMenuAction(
    "AudioTrack",
    "Enable All",
    "ext-instruments.enable",
  );
  void context.ui.registerContextMenuAction(
    "Scene",
    "Enable All",
    "ext-instruments.enable",
  );
}
