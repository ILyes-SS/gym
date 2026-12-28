import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isPlan, planList, plans } from "@/lib/plans";
import PlanWeek from "./PlanWeek";

type Props = { params: Promise<{ plan: string }> };

export const generateStaticParams = () => planList.map(({ slug }) => ({ plan: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { plan } = await params;
  if (!isPlan(plan)) return {};
  return { title: `${plans[plan].name} plan`, description: plans[plan].summary };
}

export default async function PlanPage({ params }: Props) {
  const { plan } = await params;
  if (!isPlan(plan)) notFound();
  return <PlanWeek key={plan} slug={plan} />;
}
