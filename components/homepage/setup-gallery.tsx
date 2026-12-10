import SetupGalleryGrid from "./setup-gallery-grid";

export default function SetupGallery() {
  return (
    <section className="mx-auto mt-[4.2rem] mb-12.5 w-full max-w-360">
      <p className="text-ink-muted mb-2 text-center text-xl/6 font-semibold">
        Share your setup with
      </p>

      <h2 className="text-heading text-ink text-center font-bold">#FuniroFurniture</h2>

      <div className="mt-5 h-auto xl:h-180">
        <SetupGalleryGrid />
      </div>
    </section>
  );
}
