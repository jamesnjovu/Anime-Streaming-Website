import type { Metadata } from "next";
import HeroSlider from "@/components/HeroSlider";
import AnimeRow from "@/components/AnimeRow";
import { getTopAiring, getTopPopular, getTopUpcoming } from "@/lib/jikan";

export const metadata: Metadata = {
  title: "AniStream — Watch Anime Online",
  description:
    "Discover and stream the latest airing anime, all-time popular series, and upcoming releases.",
};

export default async function HomePage() {
  // Fetch data server-side in parallel
  const [airingRes, popularRes, upcomingRes] = await Promise.allSettled([
    getTopAiring(),
    getTopPopular(),
    getTopUpcoming(),
  ]);

  const airingAnimes =
    airingRes.status === "fulfilled" ? airingRes.value.data : [];
  const popularAnimes =
    popularRes.status === "fulfilled" ? popularRes.value.data : [];
  const upcomingAnimes =
    upcomingRes.status === "fulfilled" ? upcomingRes.value.data : [];

  return (
    <>
      {/* Hero Slider — top 8 airing anime */}
      <HeroSlider animes={airingAnimes.slice(0, 8)} />

      {/* Currently Airing row */}
      <AnimeRow
        title="Currently Airing"
        animes={airingAnimes.slice(0, 16)}
        viewAllHref="/browse?type=airing"
      />

      {/* Popular All Time */}
      <AnimeRow
        title="All-Time Popular"
        animes={popularAnimes.slice(0, 16)}
        viewAllHref="/browse?type=popular"
      />

      {/* Upcoming */}
      <AnimeRow
        title="Coming Soon"
        animes={upcomingAnimes.slice(0, 16)}
        viewAllHref="/browse?type=upcoming"
      />
    </>
  );
}
