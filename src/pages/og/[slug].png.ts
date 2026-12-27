import type { APIRoute, GetStaticPaths } from "astro";
import { projects, type Project } from "../../data/projects";
import { drawSocialImage } from "../../lib/social-image";

// One preview image per project with a case study, e.g. /og/reconciliation.png.
export const getStaticPaths = (() =>
  projects.filter((p) => p.caseStudy).map((project) => ({ params: { slug: project.slug }, props: { project } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ project: Project }> = async ({ props }) =>
  new Response(new Uint8Array(await drawSocialImage(props.project)), { headers: { "Content-Type": "image/png" } });
