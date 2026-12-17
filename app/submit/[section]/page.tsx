import { permanentRedirect } from "next/navigation";

/** Resources are curated by hand now; makers launch their products instead. */
export default function Page() {
  permanentRedirect("/launches/submit");
}
