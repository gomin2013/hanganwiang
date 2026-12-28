// Each signed-in area's pages: the dashboard sidebar and the user menu both read these, so they always match.
// label = i18n key, or L(th, en) text for the employer area (Thai + English only).
import { Bell, Inbox, BookOpen, Bookmark, Briefcase, CreditCard, FileText, LayoutDashboard, LifeBuoy, PlusCircle, Search, Send, UserRound, Users, UsersRound } from "lucide-react"

import type { DashGroup } from "@/components/dashboard-shell"
import { L } from "@/lib/locale"

export const candidateNav: DashGroup[] = [
  {
    label: "groupJobs",
    items: [
      { to: "/account", label: "overview", icon: LayoutDashboard, end: true },
      { to: "/account/saved", label: "savedJobs", icon: Bookmark },
      { to: "/account/search", label: "findJob", icon: Search },
      { to: "/account/applications", label: "myApplications", icon: Send },
      { to: "/account/resume", label: "resume", icon: FileText },
      { to: "/account/notifications", label: "notifications", icon: Bell },
    ],
  },
  {
    label: "profile",
    items: [
      { to: "/account/profile", label: "myAccount", icon: UserRound },
      { to: "/account/help", label: "help", icon: BookOpen },
      { to: "/account/contact", label: "contactAdmin", icon: LifeBuoy },
    ],
  },
]

export const employerNav: DashGroup[] = [
  {
    label: L("งาน", "Jobs"),
    items: [
      { to: "/employer", label: L("ประกาศของฉัน", "My listings"), icon: Briefcase, end: true },
      { to: "/employer/post", label: L("ลงประกาศ", "Post a job"), icon: PlusCircle },
      { to: "/employer/applicants", label: L("ผู้สมัคร", "Applicants"), icon: Inbox },
      { to: "/employer/candidates", label: L("หาคน", "Find people"), icon: UsersRound },
      { to: "/employer/notifications", label: L("การแจ้งเตือน", "Notifications"), icon: Bell },
    ],
  },
  {
    label: L("บัญชี", "Account"),
    items: [
      { to: "/employer/profile", label: L("บัญชีของฉัน", "My account"), icon: UserRound },
      { to: "/employer/team", label: L("ทีมร้าน", "Business team"), icon: Users },
      { to: "/employer/plans", label: L("แพ็กเกจ", "Plans"), icon: CreditCard },
      { to: "/employer/help", label: L("ช่วยเหลือ", "Help"), icon: BookOpen },
      { to: "/employer/contact", label: L("ติดต่อทีมงาน", "Contact the team"), icon: LifeBuoy },
    ],
  },
]
