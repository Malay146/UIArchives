import { permanentRedirect } from "next/navigation";

/** Public submissions are launches now. */
export default function Page() {
  permanentRedirect("/launches/submit");
}
