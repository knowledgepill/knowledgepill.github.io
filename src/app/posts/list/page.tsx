import {redirect} from "next/navigation";

/** The address of the list in the first design. */
export default function OldList() {
  redirect("/articles");
}
