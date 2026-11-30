import type { Metadata } from "next";
import "./globals.css";
import Nav from "./Nav";
import NavSpacer from "./NavSpacer";
import PageTransition from "./PageTransition";
import { GalleryProvider } from "./GalleryContext";
import ScrollReset from "./ScrollReset";
import SplashScreen from "./SplashScreen";

export const metadata: Metadata = {
  title: "ANIKA MALHOTRA",
  description: "A personal website with Anika Malhotra's technical work and art, built from React and Next.js.",
  icons: {
    icon: "/person-website-icon-square.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="relative h-screen overflow-y-auto flex flex-col">
        <SplashScreen />
        <GalleryProvider>
          <ScrollReset />
          <Nav />
          <NavSpacer>
            <PageTransition>{children}</PageTransition>
          </NavSpacer>
        </GalleryProvider>
      </body>
    </html>
  );
}
