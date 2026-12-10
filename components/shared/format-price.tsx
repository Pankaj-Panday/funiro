const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export const formatPrice = (price: number) => priceFormatter.format(price);

type Props = {
  price: number;
  className?: string;
};

export default function FormatPrice({ price, className }: Props) {
  return <span className={className}>{formatPrice(price)}</span>;
}
