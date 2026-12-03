import type { FlagshipProject } from "@/data/types";
import { KuboTelemetryScrub } from "./KuboTelemetryScrub";
import { TaraConstraintSwitcher } from "./TaraConstraintSwitcher";
import { BinhiIterationStrip } from "./BinhiIterationStrip";
import { JustifUiCitationContrast } from "./JustifUiCitationContrast";
import { AgapCkdBoundaryToggle } from "./AgapCkdBoundaryToggle";

export function MiniatureSwitch({ id }: { id: FlagshipProject["miniatureId"] }) {
  switch (id) {
    case "kubo":
      return <KuboTelemetryScrub />;
    case "tara":
      return <TaraConstraintSwitcher />;
    case "binhi":
      return <BinhiIterationStrip />;
    case "justifui":
      return <JustifUiCitationContrast />;
    case "agap-ckd":
      return <AgapCkdBoundaryToggle />;
  }
}
