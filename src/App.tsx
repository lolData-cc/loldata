import { Routes, Route, useLocation } from "react-router-dom"
import { useEffect, useLayoutEffect, useRef } from "react";
import { useAmbientLight } from "@/hooks/useAmbientLight";
import { useTheme } from "@/hooks/useTheme";
import { applyThemeClass } from "@/lib/uiPrefs";
import { Navbar } from "@/components/navbar"
import { supabase } from "@/lib/supabaseClient"
import { Footer } from "@/components/footer"
import SummonerPage from "@/pages/summonerpage"
import SeasonPage from "@/pages/seasonpage"
import DashboardPage from "@/pages/dashboard"
import DesktopAuthPage from "@/pages/desktopauth"
import DownloadPage from "@/pages/downloadpage"
import ResetPasswordPage from "@/pages/resetpassword"
import LearnPage from "@/pages/learnpage"
import ExplorerPage from "@/pages/explorerpage"
import ImprovementTreePage from "@/pages/improvementtreepage"
import LoginPage from "@/pages/loginpage"
import MatchPage from "@/pages/matchpage"
import PlayerProfilePage from "@/pages/playerprofilepage"
import NotFoundPage from "@/pages/notfoundpage"
import { Toaster } from "sonner"
import AuthGuard from "@/components/authguard"
import { LiveViewerProvider } from "./context/liveviewercontext";
import { LiveToastOnBoot } from "@/components/livetoastonboot"
import { HardwareAccelerationWarning } from "@/components/hardwareaccelerationwarning"
import { DotPattern } from "@/components/ui/dot-pattern"
if (typeof window !== "undefined") {
  window.history.scrollRestoration = "manual";
  // @ts-expect-error: expose supabase on window for console debugging
  window.supabase = supabase
}
// #region contexts
import { AuthProvider } from "@/context/authcontext"
import ItemPage from "./pages/itempage";
import ChampionsIndexPage from "./pages/championsindexpage";
import { ChampionPickerProvider } from "@/context/championpickercontext";
import ChampionDetailPage from "./pages/championdetailpage";
import PatchNotesPage from "./pages/patchnotespage";
import StreamersInfiniteCarousel from "./components/streeamerscarousel";
import PricingPage from "./pages/pricingpage";
import AuthCallback from "./auth/callback";
import RiotCallbackPage from "./pages/riotcallback";
import OverlayPage from "./pages/overlaypage";
import WordShiftOnScroll from "./components/features1";
import { SummonerShowcase } from "./components/home/SummonerShowcase";
import { CoachShowcase } from "./components/home/CoachShowcase";
import { ReplayShowcase } from "./components/home/ReplayShowcase";
import { DesktopShowcase } from "./components/home/DesktopShowcase";
import SearchDialogMock from "./components/searchdialogmock";
import { Button } from "./components/ui/button";
import { Jax } from "./components/areyouwithus";
import { HeroLive } from "./components/home/HeroLive";
import LeaderboardPage from "@/pages/leaderboardpage";
import TierlistPage from "@/pages/tierlistpage";
import PlaygroundPage from "./pages/playgroundpage";
import TotalMasteryPage from "./pages/totalmastery";
import PrivacyPolicyPage from "@/pages/privacypolicypage";
import TermsOfServicePage from "@/pages/termsofservicepage";
import StreamersPage from "@/pages/streamerspage";
import ScoutPage from "@/pages/scoutpage";
import ScoutCreateLobbyPage from "@/pages/scoutcreatelobbypage";
import ScoutLobbyPage from "@/pages/scoutlobbypage";
import ScoutClaimPage from "@/pages/scoutclaimpage";
import BillingSuccessPage from "@/pages/billingsuccess";
import BillingCancelPage from "@/pages/billingcancel";
import ContactPage from "@/pages/contactpage";
import StatusPage from "@/pages/statuspage";
import { QuickSlotsRail } from "@/components/home-shortcuts/QuickSlotsRail";
import { BackendOfflineBanner } from "@/components/backendofflinebanner";
//

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}



function HomePage() {
  const learnRef = useRef<HTMLDivElement | null>(null);

  const handleDiscover = () => {
    if (learnRef.current) {
      const top = learnRef.current.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - 100, behavior: "smooth" });
    }
  };

  return (
    <div className="relative min-h-screen">
      <div className="relative z-10">
        <div className="flex flex-col">
          {/* Hero — the facade. "Explore the data" scrolls to the first
              showcase below (#learn). */}
          <div>
            <HeroLive onExplore={handleDiscover} />
            <div ref={learnRef} id="learn">
              <SummonerShowcase />
            </div>
          </div>

          {/* Product showcases, in the hero's language */}
          <CoachShowcase />
          <ReplayShowcase />
          <DesktopShowcase />

          {/* Membership CTA → inline pricing slide-swap.
              Jax is a fixed-height full-bleed panel with no vertical padding,
              so wrap it in the showcases' own py-20/28 rhythm — otherwise the
              gap above/below it is only half of the inter-showcase spacing. */}
          <div className="py-20 md:py-28">
            <Jax />
          </div>

          {/* Live streamers — same top rhythm as a showcase (pairs with Jax's
              pb to give the full inter-section gap). */}
          <section className="pt-20 md:pt-28">
            <StreamersInfiniteCarousel />
          </section>
        </div>
      </div>
    </div>
  );
}

function AmbientLightOverlay() {
  const { intensity } = useAmbientLight()
  const { pathname } = useLocation()
  if (intensity <= 0) return null
  // Skip on homepage — the hero image has its own lighting
  if (pathname === "/") return null
  const opacity = intensity / 100 * 0.08 // max 8% opacity
  // A soft "overhead" wash whose source sits ABOVE the fold (50% -10%) so it
  // fades in gently from the top and dissipates before the content. The old
  // version offset the whole div to top-[400px] with the gradient brightest at
  // that exact hard edge, which drew a visible horizontal band slicing across a
  // match card — and re-appeared on every navigation as RootLayout remounts.
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[900px]" style={{
      background: `radial-gradient(130% 90% at 50% -10%, rgba(180,195,210,${opacity}) 0%, transparent 72%)`,
    }} />
  )
}

export function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { pathname } = useLocation()
  const { theme } = useTheme()
  // Champion DETAIL pages (/champions/<id>…) get the match-page treatment: the
  // full-bleed splash hero slides UP under a floating, transparent navbar (no
  // reserved spacer, no top margin) instead of sitting below a solid bar.
  const isChampDetail = pathname.startsWith("/champions/")
  const navbarSticky = pathname === "/" || pathname === "/billing/success" || isChampDetail
  const noTopMargin = pathname === "/" || pathname === "/streamers" || isChampDetail
  const contentMargin = noTopMargin ? "mt-0" : "mt-4"
  // Phones feel cramped on the homepage's in-column content — give it more
  // horizontal breathing room there. Full-bleed hero/separator sections use
  // w-screen breakouts so they're unaffected. Other pages keep px-4.
  const horizPad = pathname === "/" ? "px-6 sm:px-8" : "px-4"
  const scrollRef = useRef<HTMLDivElement>(null)

  // Scroll to top on route change
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <div
        ref={scrollRef}
        className="relative font-jetbrains subpixel-antialiased bg-liquirice text-flash w-full min-h-full flex justify-center overflow-y-scroll scrollbar-hide"
      >
        <AmbientLightOverlay />
        <div className={`xl:w-[65%] min-[2560px]:w-[55%] xl:px-0 w-full ${horizPad} flex flex-col items-center relative z-[1]`}>
          <Navbar sticky={navbarSticky} addOffsetSpacer={navbarSticky && !isChampDetail} fullBleed={isChampDetail} />
          <div className={`${contentMargin} w-full`}>{children}</div>
          {/* key on pathname: RootLayout persists across navigations, so the
              footer would otherwise reveal only once for the whole session.
              Remounting it per route re-arms its scroll-in entrance animation. */}
          <Footer key={pathname} className="mt-32" />
        </div>
        {/* Quick Slots — floating shortcut rail on the centre-right edge,
            site-wide. Gated by the Preferences → Customizations toggle
            (renders nothing when off). */}
        <QuickSlotsRail />
        {/* Only rendered while the backend is unreachable (see lib/backendStatus) */}
        <BackendOfflineBanner />
      </div>
    </>
  )
}
/**
 * Every route starts at the top.
 *
 * ⚠️ NOT INSIDE RootLayout, which is where this used to live and still does.
 * Nine routes are mounted bare — /download, /matches/:matchId, /dashboard,
 * /login and the callbacks — so they never ran it: clicking "download" from the
 * bottom of the homepage opened the download page ALREADY SCROLLED to the
 * bottom, because a client-side navigation keeps the window's scroll position
 * and nothing on that page put it back.
 *
 * ⚠️ `useLayoutEffect`, so the reset happens BEFORE the browser paints. With a
 * plain effect the new page is drawn once at the old scroll position and then
 * jumps, which is a visible flash of the wrong screen.
 *
 * A hash is an explicit request to land somewhere other than the top, so it is
 * left alone.
 */
function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (window.location.hash) return
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
  const { theme } = useTheme()
  // Keep <html> class in sync with the stored theme — covers cross-tab
  // changes (the storage event updates the hook, this flips the class) and
  // any first-mount drift from the pre-paint boot script in index.html.
  useEffect(() => { applyThemeClass(theme) }, [theme])
  return (
      <AuthProvider>
        <LiveViewerProvider>
          <ChampionPickerProvider>
            {/* Single global Toaster — mounted here (App) so it covers every
                route exactly once. A second one used to live in RootLayout,
                which double-rendered every toast on RootLayout pages. */}
            <Toaster
              position="top-right"
              theme={theme}
              closeButton={false}
              toastOptions={{
                classNames: {
                  title: "font-jetbrains !text-flash/40 ",
                  description: "font-geist !text-flash",
                  actionButton: "!bg-jade/20 uppercase font-jetbrains",
                  // Transparent and border-less: every toast on this site is a
                  // custom one that paints its own raised surface. The old
                  // !bg-liquirice was the SAME colour as the page, so a toast
                  // had no ground at all, and !border-flash/20 was a pale
                  // outline — the one border the design system rules out.
                  toast: "!bg-transparent !border-0 !shadow-none !p-0",
                },
              }}
            />

            <LiveToastOnBoot />
            <HardwareAccelerationWarning />
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<RootLayout><HomePage /></RootLayout>} />
              <Route path="/patch-notes" element={<RootLayout><PatchNotesPage /></RootLayout>} />
              <Route path="/summoners/:region/:slug/season" element={<RootLayout><SeasonPage /></RootLayout>} />
              <Route path="/summoners/:region/:slug" element={<RootLayout><SummonerPage /></RootLayout>} />
              <Route path="/players/:slug" element={<RootLayout><PlayerProfilePage /></RootLayout>} />
              <Route path="/dashboard/:tab?" element={<AuthGuard ><DashboardPage /></AuthGuard >} />
              {/* Not behind AuthGuard: it has to be able to SAY you are signed
                  out rather than bounce you into a loop back through login. */}
              <Route path="/desktop-auth" element={<DesktopAuthPage />} />
              <Route path="/download" element={<DownloadPage />} />
              <Route
                path="/learn"
                element={
                  <AuthGuard>
                    <LearnPage />
                  </AuthGuard>
                }
              />
              <Route
                path="/learn/explorer"
                element={
                  <AuthGuard>
                    <ExplorerPage />
                  </AuthGuard>
                }
              />
              <Route
                path="/learn/tree"
                element={
                  <AuthGuard>
                    <ImprovementTreePage />
                  </AuthGuard>
                }
              />
              <Route path="/champions/:champId/guides/:guideId" element={<RootLayout><ChampionDetailPage /></RootLayout>} />
              <Route path="/champions/:champId/:tab?" element={<RootLayout><ChampionDetailPage /></RootLayout>} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/matches/:matchId" element={<MatchPage />} />
              <Route path="/champions" element={<RootLayout><ChampionsIndexPage /></RootLayout>} />
              <Route path="/leaderboards" element={<RootLayout><LeaderboardPage /></RootLayout>} />
              <Route path="/tierlist/:role?" element={<RootLayout><TierlistPage /></RootLayout>} />
              <Route path="/items/:itemId" element={<RootLayout><ItemPage /></RootLayout>} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/auth/riot/callback" element={<RiotCallbackPage />} />
              <Route path="/overlay/:region/:slug" element={<OverlayPage />} />
              <Route path="/pricing" element={<RootLayout> <PricingPage /> </RootLayout>}/>
              <Route path="/billing/success" element={<RootLayout> <BillingSuccessPage /> </RootLayout>}/>
              <Route path="/billing/cancel" element={<RootLayout> <BillingCancelPage /> </RootLayout>}/>
              <Route path="/contact" element={<RootLayout> <ContactPage /> </RootLayout>}/>
              <Route path="/status" element={<RootLayout> <StatusPage /> </RootLayout>}/>
              <Route path="/dle" element={<RootLayout> <PlaygroundPage /> </RootLayout>}/>
              <Route path="/mastery" element={<RootLayout> <TotalMasteryPage /> </RootLayout>}/>
              <Route path="/privacy" element={<RootLayout><PrivacyPolicyPage /></RootLayout>} />
              <Route path="/terms" element={<RootLayout><TermsOfServicePage /></RootLayout>} />
              <Route path="/streamers" element={<RootLayout><StreamersPage /></RootLayout>} />
              <Route path="/scout" element={<RootLayout><ScoutPage /></RootLayout>} />
              <Route
                path="/scout/new"
                element={
                  <AuthGuard>
                    <RootLayout>
                      <ScoutCreateLobbyPage />
                    </RootLayout>
                  </AuthGuard>
                }
              />
              {/* Claim page is registered BEFORE /scout/:slug so the
                  static "claim" segment wins over the dynamic slug. */}
              <Route
                path="/scout/claim/:token"
                element={
                  <RootLayout>
                    <ScoutClaimPage />
                  </RootLayout>
                }
              />
              <Route
                path="/scout/:slug"
                element={
                  <RootLayout>
                    <ScoutLobbyPage />
                  </RootLayout>
                }
              />
              <Route
                path="/scout/:slug/:tab"
                element={
                  <RootLayout>
                    <ScoutLobbyPage />
                  </RootLayout>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </ChampionPickerProvider>
        </LiveViewerProvider>
      </AuthProvider>
  )
}

export default App
