import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono, Playwrite_DE_Grund } from "next/font/google";
import { StudioThemeProvider } from "@/components/studio/StudioThemeProvider";
import { AudioProvider } from "@/components/studio/AudioProvider";
import { CursorProvider } from "@/components/studio/StudioCursor";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-plex-mono",
  display: "swap",
});

const playwrite = Playwrite_DE_Grund({
  variable: "--font-playwrite",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://brypena.com"),
  title: "Bryant Peña — Engineer, Designer & AI",
  description:
    "Portfolio studio of Justin Dayne Bryant Lunar Peña. Software engineering, product design, empirical HCI, and AI systems.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://brypena.com",
    siteName: "Bryant Peña",
    title: "Bryant Peña — Engineer, Designer & AI",
    description:
      "Portfolio studio of Justin Dayne Bryant Lunar Peña. Software engineering, product design, empirical HCI, and AI systems.",
    images: [
      {
        url: "/og-card-2029.jpg",
        width: 2400,
        height: 1260,
        alt: "Bryant Peña — Engineer, Designer & Human-Centered AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bryant Peña — Engineer, Designer & AI",
    description:
      "Portfolio studio of Justin Dayne Bryant Lunar Peña. Software engineering, product design, empirical HCI, and AI systems.",
    images: ["/og-card-2029.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="daylight"
      className={`${jakarta.variable} ${plexMono.variable} ${playwrite.variable}`}
    >
      <body className="antialiased selection:bg-[var(--accent-soft)]">
        <StudioThemeProvider>
          <AudioProvider>
            <CursorProvider>{children}</CursorProvider>
          </AudioProvider>
        </StudioThemeProvider>
      </body>
    </html>
  );
}
