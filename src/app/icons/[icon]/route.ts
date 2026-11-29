import { renderAppIcon } from "@/lib/seo/app-icon";

const iconDimensions: Record<string, number> = {
  "192.png": 192,
  "512.png": 512,
};

/** Prerenders the 192×192 and 512×512 PNG manifest icons at build time. */
export function generateStaticParams() {
  return Object.keys(iconDimensions).map((icon) => ({ icon }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/icons/[icon]">,
) {
  const { icon } = await params;
  const dimension = iconDimensions[icon];
  if (!dimension) return new Response("Not found", { status: 404 });

  return renderAppIcon(dimension);
}
