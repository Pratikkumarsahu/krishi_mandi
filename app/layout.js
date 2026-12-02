import { DM_Sans, Fraunces, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/ui/motion-primitives";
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

export const metadata = {
  title: "Krishi Mandi — Know Your Price. Grow Your Profit.",
  description:
    "Check live mandi rates, spot 14-day price trends, compare nearby markets, and get simple AI selling advice—all built for Indian farmers.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-warm-cream text-on-warm-cream font-body">
        <MotionProvider>
          <FarmProvider>
            <IntroLoader />
            <Navbar />
            <main id="top" className="flex-1">
              {children}
            </main>
            <Footer />
          </FarmProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
