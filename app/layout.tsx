import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ezrarahmaditya.vercel.app"),
  title: {
    default: "Ezra Rahmaditya",
    template: "%s - Ezra Rahmaditya",
  },
  description:
    "Portofolio Ezra Rahmaditya, mahasiswa Teknik Informatika Universitas Budi Luhur yang berfokus pada pengembangan web, Laravel, .NET C#, dan Android.",
  keywords: [
    "Ezra Rahmaditya",
    "Raden Ezra Rahmaditya",
    "Ezra Rahmaditya portofolio",
    "Ezra Rahmaditya budi luhur",
    "Portfolio Teknik Informatika",
    "Teknik Informatika",
    "AI Engineer Intern",
    "Budi Luhur University",
    "Developer Depok",
    "Intern Teknik Informatika",
  ],
  authors: [{ name: "Ezra Rahmaditya", url: "https://ezrarahmaditya.vercel.app" }],
  creator: "Ezra Rahmaditya",
  publisher: "Ezra Rahmaditya",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: { canonical: "https://ezrarahmaditya.vercel.app" },
  icons: {
    icon: [
      { url: "/ico/ezra-rahmaditya.ico" },
      { url: "/ico/ezra-rahmaditya-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/ico/ezra-rahmaditya-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/ico/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: "Ezra Rahmaditya",
    locale: "id_ID",
    title: "Ezra Rahmaditya",
    description: "Portofolio Ezra Rahmaditya, mahasiswa Teknik Informatika yang berfokus pada pengembangan perangkat lunak dan AI,LLM,RAG.",
    images: ["https://ezrarahmaditya.vercel.app/gmi/ezra-rahmaditya-portofolio.webp"],
    url: "https://ezrarahmaditya.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ezra Rahmaditya",
    description: "Portofolio Ezra Rahmaditya, mahasiswa Teknik Informatika yang berfokus pada pengembangan perangkat lunak dan AI Engineer Enthusiast.",
    images: ["https://ezrarahmaditya.vercel.app/gmi/news/3.webp"],
  },
  other: {
    "google-site-verification": "-Y1H0qnowNjaw235i6sfEA-zZklNfi5p-ex9QbCdqDc",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ezra Rahmaditya",
  alternateName: "Raden Ezra Rahmaditya",
  jobTitle: "Mahasiswa Teknik Informatika",
  description:
    "Mahasiswa Teknik Informatika Universitas Budi Luhur yang berfokus pada AI Engineer dan software engineering.",
  url: "https://ezrarahmaditya.vercel.app",
  image: "https://ezrarahmaditya.vercel.app/gmi/ezra-rahmaditya-portofolio.webp",
  email: "mailto:ezrarahmadityaa@gmail.com",
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Universitas Budi Luhur",
  },
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Universitas Budi Luhur",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Depok",
    addressCountry: "ID",
  },
  knowsAbout: ["TypeScript", "Python", "PHP", "C#", "JavaScript", "Android", "MySQL"],
  sameAs: [
    "https://github.com/ejerai",
    "https://www.linkedin.com/in/ezra-rahmaditya-16671a328/",
    "https://www.instagram.com/ejeraaiii",
    "https://www.youtube.com/@ezragenS",
    "https://www.tiktok.com/@ejerayy",
    "https://www.blogger.com/profile/17646699077233676938",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Ezra Rahmaditya",
  url: "https://ezrarahmaditya.vercel.app",
  inLanguage: "id-ID",
  about: { "@type": "Person", name: "Ezra Rahmaditya" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono&family=Caveat:wght@700&display=swap" rel="stylesheet" />
        <noscript><style>{".w{clip-path:none!important}.nm path,.arr path{stroke-dashoffset:0!important}"}</style></noscript>
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </body>
    </html>
  );
}
