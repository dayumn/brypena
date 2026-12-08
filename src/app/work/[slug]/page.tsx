import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { flagshipProjects } from "@/data/projects";
import { CaseStudySpine } from "@/components/work/CaseStudySpine";

export function generateStaticParams() {
  return flagshipProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = flagshipProjects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} — Bryant Peña`,
    description: project.subtitle,
  };
}

export default async function WorkCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = flagshipProjects.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();
  const project = flagshipProjects[idx];
  const prevProject =
    flagshipProjects[(idx - 1 + flagshipProjects.length) % flagshipProjects.length];
  const nextProject = flagshipProjects[(idx + 1) % flagshipProjects.length];
  return (
    <CaseStudySpine project={project} prevProject={prevProject} nextProject={nextProject} />
  );
}
