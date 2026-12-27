import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getModelList, type ModelSummary } from "@/lib/api/models";
import { generationPath, makePath, modelPath } from "@/lib/model/modelPage";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const models = await getModelList();
  const makePaths = models.map(({ makeSlug }) => makePath(makeSlug));
  const uniqueMakePaths = new Set(makePaths);
  const carPaths = models.flatMap(pathsOfModel);
  const paths = ["/", "/compare", "/methodology", ...uniqueMakePaths, ...carPaths];
  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}

function pathsOfModel({ makeSlug, modelSlug, generations }: ModelSummary): string[] {
  const generationPaths = generations.map(({ slug }) => generationPath(makeSlug, modelSlug, slug));
  return [modelPath(makeSlug, modelSlug), ...generationPaths];
}
