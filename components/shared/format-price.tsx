// Whole rupees show no decimals; paise appear only when there are any.
const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPrice = (price: number) => priceFormatter.format(price);

type Props = {
  price: number;
  className?: string;
};

export default function FormatPrice({ price, className }: Props) {
  return <span className={className}>{formatPrice(price)}</span>;
}
