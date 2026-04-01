import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: {
    default: "AniStream — Watch Anime Online",
    template: "%s | AniStream",
  },
  description:
    "AniStream — your go-to destination for streaming anime. Watch the latest airing series, explore timeless classics, and discover new favorites.",
  keywords: ["anime", "streaming", "watch anime online", "free anime"],
  openGraph: {
    type: "website",
    siteName: "AniStream",
    title: "AniStream — Watch Anime Online",
    description: "Stream the latest and greatest anime, all in one place.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="footer">
          <div className="footer__logo">AniStream</div>
          <p>Built for educational purposes. All anime content belongs to their respective owners.</p>
        </footer>
      </body>
    </html>
  );
}
