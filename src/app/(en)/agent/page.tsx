import { A2AView, a2aMetadata } from "@/views/A2AView";

export const metadata = a2aMetadata("en");

export default function A2APage() {
  return <A2AView lang="en" />;
}
