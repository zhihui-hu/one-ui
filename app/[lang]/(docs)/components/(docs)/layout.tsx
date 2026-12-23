import ComponentDetailLayout from "@/components/gallery/ComponentDetailLayout";

export default function ComponentDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ComponentDetailLayout>{children}</ComponentDetailLayout>;
}
