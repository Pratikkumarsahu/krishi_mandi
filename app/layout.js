import {
  DM_Sans,
  Fraunces,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Gurmukhi,
  Noto_Serif_Devanagari,
  Noto_Serif_Gurmukhi,
} from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/ui/motion-primitives";
import { LanguageProvider } from "@/components/LanguageProvider";
import { FarmProvider } from "@/components/providers/FarmContext";
import { IntroLoader } from "@/components/IntroLoader";
import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-noto-sans-devanagari",
  display: "swap",
  preload: false,
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-noto-serif-devanagari",
  display: "swap",
  preload: false,
});

const notoSansGurmukhi = Noto_Sans_Gurmukhi({
  subsets: ["gurmukhi", "latin"],
  variable: "--font-noto-sans-gurmukhi",
  display: "swap",
  preload: false,
});

const notoSerifGurmukhi = Noto_Serif_Gurmukhi({
  subsets: ["gurmukhi", "latin"],
  variable: "--font-noto-serif-gurmukhi",
  display: "swap",
  preload: false,
});

export const metadata = {
  title: "Krishi Mandi — Know Your Price. Grow Your Profit.",
  description:
    "Check live mandi rates, spot 14-day price trends, compare nearby markets, and get simple AI selling advice—all built for Indian farmers.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${notoSansDevanagari.variable} ${notoSerifDevanagari.variable} ${notoSansGurmukhi.variable} ${notoSerifGurmukhi.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-warm-cream text-on-warm-cream font-body"
      >
        <MotionProvider>
          <LanguageProvider>
            <FarmProvider>
              <IntroLoader />
              <Navbar />
              <main id="top" className="flex-1">
                {children}
              </main>
              <Footer />
            </FarmProvider>
          </LanguageProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
