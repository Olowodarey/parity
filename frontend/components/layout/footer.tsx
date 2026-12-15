import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/section";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Platform",
    links: [
      { label: "Market intelligence", href: "#platform" },
      { label: "Effective cost simulator", href: "#demo" },
      { label: "Cross-issuer comparison", href: "#platform" },
      { label: "Corporate actions", href: "#corporate-actions" },
    ],
  },
  {
    heading: "Understand",
    links: [
      { label: "How Parity works", href: "#how-it-works" },
      { label: "Methodology", href: "#methodology" },
      { label: "Learn the basics", href: "/learn" },
      { label: "Data sources", href: "#data-sources" },
    ],
  },
  {
    heading: "Reference",
    links: [
      { label: "Full methodology", href: "/methodology" },
      { label: "CoinGecko", href: "https://www.coingecko.com" },
      { label: "Solana", href: "https://solana.com" },
      { label: "xStocks", href: "https://xstocks.com" },
    ],
  },
];

export function Footer() {
  return (
    <footer id="about" className="border-t border-line bg-panel py-16">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Parity is intelligence for the long tail of tokenized real-world assets on Solana:
              live prices, true cost, cross-chain parity and the on-chain evidence behind each
              number, all from the CoinGecko API.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <p className="text-sm font-medium text-ink">{col.heading}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => {
                    const external = link.href.startsWith("http");
                    return (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-sm text-muted transition-colors hover:text-ink"
                          {...(external
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                        >
                          {link.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-line pt-8">
          <p className="mb-4 text-sm font-medium text-muted">
            Powered by the{" "}
            <a
              href="https://www.coingecko.com/en/api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal underline decoration-line-strong underline-offset-2 hover:text-ink"
            >
              CoinGecko API
            </a>{" "}
            — prices, liquidity, on-chain pools and token data.
          </p>
          <p className="text-xs leading-relaxed text-faint">
            Prices, liquidity and on-chain pool data are live from{" "}
            <a
              href="https://www.coingecko.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted underline decoration-line-strong underline-offset-2 hover:text-ink"
            >
              CoinGecko
            </a>{" "}
            and refresh as you browse. Each view is labelled Live or Sample; if the backend is
            unreachable, Parity falls back to clearly-marked sample data and never presents it as
            live. Parity is not affiliated with, or endorsed by, CoinGecko, Solana or any issuer
            named here.
          </p>
          <p className="mt-5 text-xs leading-relaxed text-faint">
            Parity is an informational research tool. It does not take custody of funds or act as a
            broker: where you choose to buy, Parity only builds a transaction that your own wallet
            signs and sends, routed by Jupiter. It does not provide investment, legal or tax advice.
            Market data and cost estimates may be delayed, incomplete or inaccurate; tokenized
            assets may carry distinct legal structures, economic rights and redemption arrangements.
          </p>
          <p className="mt-6 text-xs text-faint">© 2026 Parity. All rights reserved.</p>
        </div>
      </Container>
    </footer>
  );
}
