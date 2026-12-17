import { Lab } from "./lab";

export default function Page() {
  return <Lab liveEnabled={process.env.LIVE_ENABLED === "1"} />;
}
