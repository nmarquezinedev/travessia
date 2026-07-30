import { Sidebar } from "@/components/admin/sidebar";
export default function AdminLayout({ children }: { children: React.ReactNode }) { return <div className="min-h-dvh bg-[#f8f7f8] md:flex"><Sidebar /><div className="min-w-0 flex-1 p-5 pt-20 md:p-8">{children}</div></div>; }
