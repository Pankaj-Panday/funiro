import { ButtonLink } from "@/components/ui/button";

export default function ShowMoreLink() {
  return (
    <ButtonLink
      href="/shop"
      variant="outline-primary"
      size="none"
      className="mx-auto mt-8 flex w-[15.3rem] py-3 text-sm"
    >
      Show More
    </ButtonLink>
  );
}
