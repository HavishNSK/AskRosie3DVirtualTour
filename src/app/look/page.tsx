import { PictureWall } from "@/components/wall/PictureWall";

export default function LookPage() {
  return (
    <main
      id="main"
      className="flex h-[calc(100dvh-8.5rem)] min-h-0 flex-col overflow-hidden"
    >
      <PictureWall />
    </main>
  );
}
