import { SiteChrome } from "@/components/layout/site-chrome";

/**
 * Site chrome for public/app pages. Auth screens (e.g. /login) live
 * outside this group and render their own full-page layout.
 */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteChrome>{children}</SiteChrome>;
}
