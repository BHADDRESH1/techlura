import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TECHLURA | Innovating. Promoting. Transforming.",
    template: "%s | TECHLURA",
  },
  description:
    "Building Digital Solutions. Empowering Businesses. Developing Future Talent. IT Services and Practical Internship Programs from TECHLURA, Chennai.",
  icons: {
    icon: "/brand/techlura-logo.png",
    apple: "/brand/techlura-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
