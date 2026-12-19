/** Loading this module registers `custom:therafree-card` and lists it in Home Assistant's card picker. */
import { LuButton, LuRoot, LuSegmented, LuSlider, LuState, defineElements } from "lucent-ha";
import "./card.ts";
import "./ui/editor.ts";

// The toolkit's elements the card uses, registered as <therafree-lu-...>. Only these (and what they render) reach the bundle.
defineElements("therafree", [LuRoot, LuState, LuSlider, LuSegmented, LuButton]);

interface CustomCardsWindow extends Window {
  customCards?: Array<Record<string, unknown>>;
}
const registry = window as CustomCardsWindow;
registry.customCards = registry.customCards ?? [];
if (!registry.customCards.some((card) => card.type === "therafree-card")) {
  registry.customCards.push({ type: "therafree-card", name: "TheraFree", description: "Control and monitor a Theragun: speed, pressure, battery and usage, live while it runs.", preview: false });
}
