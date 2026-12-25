import { HandbookView, handbookMetadata } from "@/views/HandbookView";

export const metadata = handbookMetadata("zh");

export default function HandbookPageZh() {
  return <HandbookView lang="zh" />;
}
