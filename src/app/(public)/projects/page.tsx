import { redirect } from "next/navigation";

// Legacy route: /portfolio is canonical.
export default function ProjectsPage() {
   redirect("/portfolio");
}
