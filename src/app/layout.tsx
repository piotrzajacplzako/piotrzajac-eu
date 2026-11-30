import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import Script from "next/script";
import MotionProvider from "@/components/MotionProvider";
import {
  PERSONAL,
  SITE_URL,
  CLOUDFLARE_ANALYTICS_TOKEN,
  SITE_TITLE,
  SITE_DESCRIPTION,
} from "@/lib/constants";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
    types: { "text/markdown": "/llms.txt" },
  },
  keywords: [
    "Piotr Zając",
    "HealthTech",
    "digital health",
    "Untitled Kingdom",
    "Monterail",
    "preventive medicine",
    "longevity",
    "founder",
  ],
  authors: [{ name: PERSONAL.fullName, url: SITE_URL }],
  creator: PERSONAL.fullName,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: PERSONAL.fullName,
    locale: "en_US",
    type: "profile",
    firstName: PERSONAL.name,
    lastName: PERSONAL.surname,
  },
  twitter: {
    card: "summary_large_image",
    creator: `@${PERSONAL.xHandle}`,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: PERSONAL.fullName,
      inLanguage: "en",
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: SITE_URL,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: PERSONAL.fullName,
      givenName: PERSONAL.name,
      familyName: PERSONAL.surname,
      url: SITE_URL,
      image: `${SITE_URL}/photo.jpg`,
      email: `mailto:${PERSONAL.email}`,
      jobTitle: "HealthTech Director",
      description: SITE_DESCRIPTION,
      worksFor: {
        "@type": "Organization",
        name: "Monterail",
        url: "https://www.monterail.com",
      },
      memberOf: {
        "@type": "Organization",
        name: "Entrepreneurs' Organization",
        url: "https://www.eonetwork.org",
      },
      knowsAbout: [
        "HealthTech",
        "Digital health product development",
        "FDA and MDR compliance",
        "Connected medical devices",
        "Remote patient monitoring",
        "Digital therapeutics",
        "FemTech",
        "Preventive medicine",
        "Longevity",
        "Venture building",
      ],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kraków",
        addressCountry: "PL",
      },
      sameAs: [PERSONAL.linkedin, PERSONAL.x],
    },
    {
      "@type": "Organization",
      name: "Untitled Kingdom",
      description:
        "HealthTech software company founded in Kraków in 2012; acquired by Monterail in December 2024.",
      foundingDate: "2012",
      foundingLocation: { "@type": "Place", name: "Kraków, Poland" },
      founder: { "@id": PERSON_ID },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen bg-background text-text-primary">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-text-primary focus:text-background"
        >
          Skip to content
        </a>
        <MotionProvider>{children}</MotionProvider>
        {CLOUDFLARE_ANALYTICS_TOKEN && (
          // Cloudflare Web Analytics: free, cookieless page-view analytics.
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            strategy="afterInteractive"
            data-cf-beacon={JSON.stringify({ token: CLOUDFLARE_ANALYTICS_TOKEN })}
          />
        )}
      </body>
    </html>
  );
}
