import Link from "next/link";
import { adjacentArtwork, ARTWORKS, getArtwork } from "@/data/artworks";
import { ROUTES } from "@/data/routes";
import { ArtworkExperience } from "@/components/artwork/ArtworkExperience";

type ArtworkPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return ARTWORKS.map((work) => ({ id: work.id }));
}

export async function generateMetadata({ params }: ArtworkPageProps) {
  const { id } = await params;
  const work = getArtwork(id);
  if (!work) {
    return { title: "Picture not found | Ask Rosie" };
  }
  return { title: `${work.title} | Ask Rosie` };
}

export default async function ArtworkPage({ params }: ArtworkPageProps) {
  const { id } = await params;
  const work = getArtwork(id);

  if (!work) {
    return (
      <main id="main" className="mx-auto max-w-xl px-4 py-16 text-[var(--ink)]">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--walnut)]">
          Crystal Bridges
        </p>
        <h1 className="display mt-3 text-3xl text-[var(--forest)]">
          Picture not found
        </h1>
        <p className="mt-4 text-[var(--ink-soft)]">
          This artwork is not in the collection yet.
        </p>
        <p className="mt-6">
          <Link
            href={ROUTES.look}
            className="text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-4"
          >
            Return to the picture wall
          </Link>
        </p>
      </main>
    );
  }

  const { prev, next } = adjacentArtwork(id);
  return <ArtworkExperience work={work} prev={prev} next={next} />;
}
