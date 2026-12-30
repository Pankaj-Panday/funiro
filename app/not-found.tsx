import SiteLayout from "./(site)/layout";
import NotFound from "./(site)/not-found";

export { metadata } from "./(site)/not-found";

// Unknown URLs are caught above the (site) group, so here the page brings the header and footer
// itself.
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
