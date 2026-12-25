import { SiteChrome } from "@/components/layout/site-chrome";
import { ToastProvider } from "@/components/ui/toast";

/**
 * Site chrome for public/app pages. Auth screens (e.g. /login) live
 * outside this group and render their own full-page layout.
 */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <SiteChrome>{children}</SiteChrome>
    </ToastProvider>
  );
}
