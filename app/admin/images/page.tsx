import { listAllImages } from "@/actions/images";
import { ImageManager } from "@/components/admin/ImageManager";

export default async function ImageManagerPage() {
  const images = await listAllImages();
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Image Manager</h1>
        <p className="mt-1 text-sm text-white/50">
          Upload, organize, animate, and reorder every image on the site.
        </p>
      </header>
      <ImageManager initialImages={images} />
    </div>
  );
}
