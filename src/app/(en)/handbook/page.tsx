import { HandbookView, handbookMetadata } from "@/views/HandbookView";

export const metadata = handbookMetadata("en");

export default function HandbookPage() {
  return <HandbookView lang="en" />;
}
