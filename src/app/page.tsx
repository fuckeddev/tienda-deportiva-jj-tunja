import CatalogApp from "@/components/public/CatalogApp";
import { getPublicCatalog } from "@/server/services/catalogService";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getPublicCatalog();
  return <CatalogApp initialData={catalog} />;
}
