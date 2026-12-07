import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TableScreen } from "@/features/table";
import { parseTableParam } from "@/lib/table-links";

export async function generateMetadata({ params }: PageProps<"/table/[id]">): Promise<Metadata> {
  const id = parseTableParam((await params).id);
  return { title: id === null ? "Table" : `Table ${id}`, robots: { index: false } };
}

export default async function TablePage({ params }: PageProps<"/table/[id]">) {
  const id = parseTableParam((await params).id);
  if (id === null) notFound();
  return <TableScreen id={id} />;
}
