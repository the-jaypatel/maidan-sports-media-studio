import { MATCH_RESULTS_TEMPLATES } from "./match-results";
import { MATCHDAY_TEMPLATES } from "./matchday";
import { OTHER_SPORTS_TEMPLATES } from "./other-sports";
import { SCORECARD_TEMPLATES } from "./scorecards";
import { SPOURAL_27_TEMPLATES } from "./spoural27";

export {
  RESULT_TYPES,
  SUPPORTED_SPORTS,
  TEMPLATE_CATEGORIES,
} from "./primitives";

export const BUILT_IN_TEMPLATES = [
  ...SPOURAL_27_TEMPLATES,
  ...MATCHDAY_TEMPLATES,
  ...MATCH_RESULTS_TEMPLATES,
  ...SCORECARD_TEMPLATES,
  ...OTHER_SPORTS_TEMPLATES,
];
