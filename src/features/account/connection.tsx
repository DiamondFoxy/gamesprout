import { tr } from "../../i18n";
import { Card } from "../../components/ui";
import { localAvailable } from "./provider";
import { useSession } from "./session";
export function ConnectionStatus() {
  const signedIn = useSession((state) => Boolean(state.user));
  return (
    <Card>
      <h2>{tr("Device storage")}</h2>
      <p>
        {localAvailable
          ? tr("SQLite on this device")
          : tr("Guest progress in this browser")}
      </p>
      <p>{signedIn ? tr("Signed in locally") : tr("Guest mode")}</p>
    </Card>
  );
}
