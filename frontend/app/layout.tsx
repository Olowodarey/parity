import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
// Display face — a confident grotesk for headlines, distinct from the Geist body
// and the Geist Mono figures. Self-hosted (no build-time Google fetch).
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WalletProvider } from "@/components/wallet/wallet-provider";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const description =
  "Understand tokenized equity prices, estimate transaction costs, compare assets and inspect Solana on-chain evidence with Parity.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Parity — Tokenized Equity Intelligence",
    template: "%s — Parity",
  },
  description,
  applicationName: "Parity",
  keywords: [
    "tokenized equities",
    "tokenized stocks",
    "xStocks",
    "Solana",
    "CoinGecko",
    "premium",
    "effective cost",
    "Token-2022",
  ],
  openGraph: {
    type: "website",
    siteName: "Parity",
    title: "Parity — Tokenized Equity Intelligence",
    description,
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Parity — Tokenized Equity Intelligence",
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a href="#top" className="skip-link">
          Skip to content
        </a>
        <WalletProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </WalletProvider>
      </body>
    </html>
  );
}
