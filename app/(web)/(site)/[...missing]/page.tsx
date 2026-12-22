import { notFound } from "next/navigation";

/** Sends unmatched nested paths to the site's own 404, header and footer included. */
export default function Missing() {
  notFound();
}
