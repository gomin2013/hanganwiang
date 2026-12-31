import { Toaster } from "@/lib/toast"
import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router"

import { DevLogins } from "@/components/dev-logins"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider, RequireRole } from "@/lib/auth"
import { routerBase } from "@/lib/locale"
import { PrefsProvider } from "@/lib/prefs"
import { StoreProvider } from "@/lib/store"
import { JobsRoute, SearchPage } from "@/zones/candidate/search"
import { CandidateShell } from "@/zones/candidate/shell"
import { AuthPage, LoginProvider, LoginRoute, ResetPasswordPage } from "@/zones/login"
import { NotificationsPage } from "@/components/notification-bell"
import { NotificationsProvider } from "@/lib/notifications"

// Each area is its own chunk, so a job seeker on a phone downloads search + sign-in, not the employer pages or the
// long legal texts. main.tsx reloads once when a chunk is gone after a deploy.
const dashboard = () => import("@/zones/candidate/dashboard")
const CandidateDashboard = lazy(() => dashboard().then((m) => ({ default: m.CandidateDashboard })))
const OverviewPage = lazy(() => dashboard().then((m) => ({ default: m.OverviewPage })))
const about = () => import("@/zones/about")
const AboutPage = lazy(() => about().then((m) => ({ default: m.AboutPage })))
const EmployerAboutPage = lazy(() => about().then((m) => ({ default: m.EmployerAboutPage })))
const privacy = () => import("@/zones/privacy")
const PrivacyPage = lazy(() => privacy().then((m) => ({ default: m.PrivacyPage })))
const terms = () => import("@/zones/terms")
const TermsPage = lazy(() => terms().then((m) => ({ default: m.TermsPage })))
const candidates = () => import("@/zones/recruiter/candidates")
const CandidatesPage = lazy(() => candidates().then((m) => ({ default: m.CandidatesPage })))
const applicants = () => import("@/zones/recruiter/applicants")
const ApplicantsPage = lazy(() => applicants().then((m) => ({ default: m.ApplicantsPage })))
const resume = () => import("@/zones/candidate/resume")
const ResumePage = lazy(() => resume().then((m) => ({ default: m.ResumePage })))
const applications = () => import("@/zones/candidate/applications")
const ApplicationsPage = lazy(() => applications().then((m) => ({ default: m.ApplicationsPage })))
const landing = () => import("@/zones/recruiter/landing")
const EmployerGate = lazy(() => landing().then((m) => ({ default: m.EmployerGate })))
const help = () => import("@/zones/help")
const HelpPage = lazy(() => help().then((m) => ({ default: m.HelpPage })))
const candidatePages = () => import("@/zones/candidate/pages")
const ContactPage = lazy(() => candidatePages().then((m) => ({ default: m.ContactPage })))
const NewsPage = lazy(() => candidatePages().then((m) => ({ default: m.NewsPage })))
const ProfilePage = lazy(() => candidatePages().then((m) => ({ default: m.ProfilePage })))
const SavedPage = lazy(() => candidatePages().then((m) => ({ default: m.SavedPage })))
const employerPages = () => import("@/zones/recruiter/pages")
const AccountPage = lazy(() => employerPages().then((m) => ({ default: m.AccountPage })))
const BillingPage = lazy(() => employerPages().then((m) => ({ default: m.BillingPage })))
const JobsPage = lazy(() => employerPages().then((m) => ({ default: m.JobsPage })))
const PostJobPage = lazy(() => employerPages().then((m) => ({ default: m.PostJobPage })))
const EditJobPage = lazy(() => employerPages().then((m) => ({ default: m.EditJobPage })))
const teamPages = () => import("@/zones/recruiter/team")
const TeamPage = lazy(() => teamPages().then((m) => ({ default: m.TeamPage })))
const JoinPage = lazy(() => teamPages().then((m) => ({ default: m.JoinPage })))

// Admin code loads only for admins; access itself is enforced by RLS, the route guard is just UX (ADR-011).
const AdminRoutes = lazy(() => import("@/zones/admin/admin"))
const AdminLoginPage = lazy(() => import("@/zones/admin/login"))

// Old paths (/c/..., /r/...) from before 2026-12-23 still work: links were already shared.
function Moved() {
  const { pathname, search } = useLocation()
  const to = pathname
    .replace(/^\/c(?=\/|$)/, "")
    .replace(/^\/r(?=\/|$)/, "/employer")
    .replace(/\/billing$/, "/plans")
    .replace(/\/profile$/, "/account")
  return <Navigate to={(to || "/") + search} replace />
}

// share-pages.mjs gives each page file its own title and canonical link. They describe the page that was loaded, so
// drop them once the visitor moves on: a stale canonical makes the phone's Share button send the wrong page.
function PageHead() {
  const { pathname } = useLocation()
  const loaded = useRef(pathname)
  useEffect(() => {
    if (pathname === loaded.current) return
    document.title = "หางานเวียง"
    document.querySelector('link[rel="canonical"]')?.remove()
  }, [pathname])
  return null
}

// The prerendered HTML of this same page (our own build output), not user input.
function FirstPage({ html }: { html: string }) {
  const { pathname } = useLocation()
  const [loaded] = useState(pathname)
  return html && pathname === loaded ? <div inert dangerouslySetInnerHTML={{ __html: html }} /> : null
}

export default function App({ first = "" }: { first?: string }) {
  return (
    <PrefsProvider>
      <StoreProvider>
        <TooltipProvider>
          <BrowserRouter basename={routerBase}>
            <PageHead />
            <AuthProvider>
              <LoginProvider>
              <NotificationsProvider>
              <Toaster />
              <Suspense fallback={<FirstPage html={first} />}>
              <Routes>
                {/* Home = job seekers. Browsing and calling an employer need no account. */}
                <Route element={<CandidateShell />}>
                  <Route element={<JobsRoute />}>
                    <Route index element={null} />
                    <Route path="jobs/:code" element={null} />
                  </Route>
                  <Route path="news" element={<NewsPage />} />
                  <Route path="saved" element={<SavedPage />} />
                  <Route path="help" element={<HelpPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="login" element={<LoginRoute />} />
                  <Route path="sign_in" element={<AuthPage initial="signin" />} />
                  <Route path="sign_up" element={<AuthPage initial="signup" />} />
                  <Route path="reset_password" element={<ResetPasswordPage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="privacy" element={<PrivacyPage />} />
                  <Route path="terms" element={<TermsPage />} />
                </Route>
                {/* Job seeker's dashboard (same layout as the employer's). /saved above stays for guests. */}
                <Route path="account" element={<RequireRole role="candidate"><CandidateDashboard /></RequireRole>}>
                  <Route index element={<OverviewPage />} />
                  <Route path="saved" element={<SavedPage />} />
                  {/* Same search as /, inside the signed-in layout. */}
                  <Route path="search/:code?" element={<SearchPage />} />
                  <Route path="resume" element={<ResumePage />} />
                  <Route path="applications" element={<ApplicationsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="help" element={<HelpPage />} />
                  <Route path="contact" element={<ContactPage />} />
                </Route>
                {/* Employers: an intro for guests, their dashboard once signed in. */}
                <Route path="employer" element={<EmployerGate />}>
                  <Route index element={<JobsPage />} />
                  <Route path="post" element={<PostJobPage />} />
                  <Route path="jobs/:id/edit" element={<EditJobPage />} />
                  <Route path="applicants" element={<ApplicantsPage />} />
                  <Route path="candidates" element={<CandidatesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<AccountPage />} />
                  <Route path="team" element={<TeamPage />} />
                  <Route path="join/:code" element={<JoinPage />} />
                  <Route path="plans" element={<BillingPage />} />
                  <Route path="about" element={<EmployerAboutPage />} />
                  <Route path="help" element={<HelpPage from="recruiter" />} />
                  <Route path="contact" element={<ContactPage from="recruiter" />} />
                </Route>
                {/* Team sign-in has its own path and look, apart from the public /login. */}
                <Route
                  path="admin/login"
                  element={<AdminLoginPage />}
                />
                <Route
                  path="admin/*"
                  element={
                    <RequireRole role="admin">
                      <AdminRoutes />
                    </RequireRole>
                  }
                />
                <Route path="c/*" element={<Moved />} />
                <Route path="r/*" element={<Moved />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
              {/* Local only (stripped from the production build): quick ways into every login. */}
              {import.meta.env.DEV && <DevLogins />}
              </NotificationsProvider>
              </LoginProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </StoreProvider>
    </PrefsProvider>
  )
}
