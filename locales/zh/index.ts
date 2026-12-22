import { showcaseText } from "@/lib/showcase";
import common from "./common.json";
import components from "./components.json";
import demos from "./demos";
import docs from "./docs.json";
import guides from "./guides.json";
import home from "./home.json";
import legal from "./legal.json";
import mcp from "./mcp.json";
import meta from "./meta.json";
import stats from "./stats.json";

const messages = {
  common,
  components: { ...components, ...showcaseText("zh") },
  demos,
  docs,
  guides,
  home,
  legal,
  mcp,
  meta,
  stats,
};

export default messages;
