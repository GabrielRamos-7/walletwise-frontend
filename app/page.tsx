import { redirect } from "next/navigation";

/** The dashboard is the app's home; `/` only forwards to it. */
export default function Home() {
  redirect("/dashboard");
}
