import DownloadDialog from "./download-dialog";
import { adsEnabled, adsenseSrc, publisher } from "./adsense";
import { GeistSans } from "geist/font/sans";
import { Analytics } from "./services";
import Nav, { Brand } from "./nav";
import { base } from "./registry";
import "./style.css";
import "./studio.css";
import "./master.css";
export const metadata = {
  metadataBase: new URL(base),
  other: { "google-adsense-account": publisher },
  verification: {
    google: Array.from(
      new Set([
        "sLN42GIqWN6fRP2malw1nSK2RBIXSBirUUWA1V545Ew",
        ...(process.env.GOOGLE_SITE_VERIFICATION
          ? [process.env.GOOGLE_SITE_VERIFICATION]
          : []),
      ]),
    ),
  },
  robots: {
    index:
      process.env.NOINDEX !== "1" &&
      process.env.VERCEL_ENV !== "preview" &&
      process.env.NODE_ENV !== "development",
    follow: true,
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={GeistSans.variable}>
      <head>
        {adsEnabled &&
          process.env.VERCEL_ENV !== "preview" &&
          process.env.NOINDEX !== "1" && (
            <script async src={adsenseSrc} crossOrigin="anonymous" />
          )}
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.theme==='dark'||(!localStorage.theme&&location.pathname==='/master-editor'))document.documentElement.classList.add('dark')}catch{}",
          }}
        />
        <Nav />
        <Analytics />
        <DownloadDialog />
        <main>{children}</main>
        <footer>
          <div className="wrap">
            <Brand />
            <a href="/master-editor">Master Editor</a>
            <a href="/sitemap.xml">Sitemap</a>
            <a href="/about">About</a>
            <a href="/privacy">Privacy & cookies</a>
            <a href="/terms">Terms</a>
            <a href="/disclaimer">Disclaimer</a>
            {process.env.CONTACT_EMAIL && <a href="/contact">Contact</a>}
          </div>
        </footer>
      </body>
    </html>
  );
}
