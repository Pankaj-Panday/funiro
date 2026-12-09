export default function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <span className="border-primary/20 border-t-primary size-10 animate-spin rounded-full border-4" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
