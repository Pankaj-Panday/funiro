import { cn } from "@/lib/utils";

type Props = {
  rating: number;
  className?: string;
};

// The same sharp ★ glyph as the product cards; a half star is a full one clipped to its left half.
export default function Rating({ rating, className }: Props) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating - fullStars >= 0.5;

  return (
    <span
      role="img"
      aria-label={`Rated ${rating} out of 5`}
      className={cn("inline-flex text-base leading-none tracking-wider", className)}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} aria-hidden className="text-ink/15 relative">
          ★
          {(index < fullStars || (index === fullStars && hasHalfStar)) && (
            <span
              className={cn(
                "text-star absolute inset-0 overflow-hidden",
                index === fullStars && "w-1/2",
              )}
            >
              ★
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
