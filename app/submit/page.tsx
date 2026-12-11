import { permanentRedirect } from "next/navigation";

/** Only resources take public submissions now. */
export default function Page() {
  permanentRedirect("/submit/resources");
}
