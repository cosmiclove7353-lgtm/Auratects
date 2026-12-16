import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { site } from "@/data/site";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import Nav from "@/components/Nav";
import Hud from "@/components/Hud";
import { PageTransitionProvider } from "@/components/PageTransition";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s — ${site.name}` },
  description: site.description,
  openGraph: {
    title: `${site.name} — Designing Spaces. Shaping Experiences.`,
    description: site.description,
    images: [{ url: "/media/house-dusk-render.webp", width: 1280, height: 720 }],
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/brand/icon.png", apple: "/brand/icon.png" },
  other: {
    "claude:search":
      "Immersive architectural portfolio website for the Auratects studio. Scroll through an animated drawing-grid intro, a sketch-to-building transformation, philosophy, approach, selected works with filters and project pages, services, process, studio and an enquiry form. Graph-paper grid, black and off-white palette with lime and red accents from the logo.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f1ed" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Hide fixed chrome while the opening logo video plays on an initial homepage visit (never blocks permanently). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=location.pathname;var isHome=p==='/'||p.endsWith('/index.html');if(isHome&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('aur-intro-done')){var d=document.documentElement;d.classList.add('intro-pending');setTimeout(function(){d.classList.remove('intro-pending')},9000)}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SmoothScroll />
        <PageTransitionProvider>
          <Nav />
          <main id="main">{children}</main>
          <Hud />
        </PageTransitionProvider>
        <Cursor />
      </body>
    </html>
  );
}
