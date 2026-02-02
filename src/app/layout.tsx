import type { Metadata } from "next";
import "./globals.css";
import { ChatPanel } from "@/components/ChatPanel";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Bundestag Lens - Explore parliamentary voting records",
  description:
    "Explore and analyze voting records from the German Bundestag. Compare parties, track topics, and see how MPs vote.",
  keywords: ["Bundestag", "German Parliament", "voting records", "transparency"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="min-h-screen">
        <div className="flex min-h-screen">
          {/* Main content area */}
          <div className="flex-1 flex flex-col max-w-[calc(100vw-400px)]">
            <Header />
            <main className="flex-1">{children}</main>
          </div>

          {/* Persistent chat panel - fixed width on right */}
          <ChatPanel />
        </div>
      </body>
    </html>
  );
}
