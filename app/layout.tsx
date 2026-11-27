import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SmoothScroll from '@/components/SmoothScroll';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "Hola te presento mi portafolio | Ingeniero de Sistemas ",
  description: "Soy un desarrollador web y este es mi portafolio, donde podrás ver mis proyectos y habilidades.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className={`${inter.className} bg-gray-950 text-gray-100 antialiased`}>
        <SmoothScroll>
          {children}
        </SmoothScroll>
        </body>
    </html>
  );
}
