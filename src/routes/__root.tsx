import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { WeddingProvider } from "@/lib/wedding/store";
import { Frame } from "@/components/wedding/frame";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "AIME® Wedding — The Universal Wedding Experience" },
      { name: "description", content: "Imaginez votre mariage. AIME compose le reste." },
      { name: "theme-color", content: "#141318" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Outfit:wght@360;460;520;600;700&display=swap" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/favicon.svg" },
    ],
  }),
  component: () => (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("aime-engine-theme");if(t==="dark")document.documentElement.dataset.aimeTheme="dark";var p=JSON.parse(localStorage.getItem("aime-reading")||"{}");if(p.motion)document.documentElement.dataset.prefMotion="reduce";if(p.text)document.documentElement.dataset.prefText="large";if(p.links)document.documentElement.dataset.prefLinks="on";if(p.contrast)document.documentElement.dataset.prefContrast="more";}catch(e){}`,
          }}
        />
        <PreviewHostBridge />
        <AuthProvider>
          <WeddingProvider>
            <Frame>
              <Outlet />
            </Frame>
          </WeddingProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
