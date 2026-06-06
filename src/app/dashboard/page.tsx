import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Navbar from '@/components/shared/navbar';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Sparkles,
  FolderOpen,
  Calendar,
  Image as ImageIcon,
  Download,
  AlertCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';

export const revalidate = 0; // Disable caching for this dashboard page

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch projects from DB
  const projects = await db.project.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      stickers: {
        select: { id: true, status: true },
      },
      exports: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-violet-500/30">
      <Navbar user={user} />

      <main className="flex-1 mx-auto max-w-7xl w-full px-6 py-10">
        {/* Welcome Hero Card */}
        <section className="relative mb-10 overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-zinc-950 via-neutral-900 to-zinc-950 p-6 md:p-8 shadow-2xl">
          <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-violet-600/10 blur-[80px]" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-fuchsia-600/10 blur-[80px]" />

          <div className="relative z-10 grid gap-6 md:grid-cols-12 items-center">
            {/* Left Content */}
            <div className="md:col-span-8 space-y-4 text-center md:text-left flex flex-col items-center md:items-start">
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                สวัสดีครับ, {user.name}!
              </h1>
              <p className="text-neutral-400 max-w-xl text-xs sm:text-sm leading-relaxed">
                ยินดีต้อนรับสู่สตูดิโอสร้างสติกเกอร์ StickerAI ของคุณ เปลี่ยนไอเดียในหัวของคุณให้กลายเป็นชุดสติกเกอร์พร้อมขายขึ้น LINE Store ได้ในไม่กี่วินาที พร้อมเริ่มสร้างแล้วหรือยัง?
              </p>
              <Link
                href="/generate"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-violet-600/20 hover:opacity-90 active:scale-[0.98] transition-all duration-200 glow-purple"
              >
                <Sparkles className="h-4 w-4 animate-pulse" />
                <span>สร้างชุดสติกเกอร์ใหม่</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Right Mascot Illustration */}
            <div className="md:col-span-4 flex justify-center">
              <div className="glass overflow-hidden rounded-2xl border border-white/10 p-1.5 shadow-xl w-36 h-36 md:w-40 md:h-40">
                <img
                  src="/dashboard_welcome_mascot.png"
                  alt="ภาพประกอบเจ้าแมวออเรนจ์นักวาดรูป"
                  className="w-full h-full rounded-xl object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Project Grid / Empty State */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
              <FolderOpen className="h-5 w-5 text-violet-400" />
              <span>โปรเจกต์ของฉัน</span>
            </h2>
            <span className="text-xs text-neutral-500 font-medium">
              แสดง {projects.length} รายการ
            </span>
          </div>

          {projects.length === 0 ? (
            <div className="glass flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-2xl border border-white/5 space-y-6">
              <div className="glass overflow-hidden rounded-2xl border border-white/10 p-1 shadow-lg w-28 h-28 md:w-32 md:h-32">
                <img
                  src="/dashboard_empty_state_mascot.png"
                  alt="ภาพประกอบเจ้าตูบยืนงงกับเฟรมวาดภาพว่างเปล่า"
                  className="w-full h-full rounded-xl object-cover"
                />
              </div>
              <div className="space-y-2 max-w-sm">
                <h3 className="text-md font-bold text-white">ยังไม่มีโปรเจกต์สติกเกอร์ในขณะนี้</h3>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  มาเริ่มเปลี่ยนไอเดียสร้างสรรค์ของคุณให้กลายเป็นเซ็ตสติกเกอร์ไลน์น่ารักคุมธีมหน้าเดียวกันกันเลย เพียงคลิกสร้างด้านล่างนี้!
                </p>
              </div>
              <Link
                href="/generate"
                className="inline-flex items-center space-x-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:opacity-90 transition-all duration-200 glow-purple"
              >
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span>เริ่มสร้างโปรเจกต์แรก</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project: any) => {
                const generatedCount = project.stickers.filter((s: any) => s.status === 'GENERATED').length;
                const zipExport = project.exports[0];

                return (
                  <div
                    key={project.id}
                    className="glass flex flex-col rounded-2xl border border-white/5 hover:border-violet-500/20 hover:bg-white/[0.03] transition-all duration-300 group shadow-md"
                  >
                    <div className="p-6 flex-1 space-y-4">
                      {/* Badge / Status */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-neutral-500 flex items-center space-x-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>
                            {new Date(project.createdAt).toLocaleDateString('th-TH', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </span>

                        {project.status === 'COMPLETED' && (
                          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[10px] font-semibold text-emerald-400 flex items-center space-x-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span>สำเร็จแล้ว</span>
                          </span>
                        )}
                        {project.status === 'PROCESSING' && (
                          <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-[10px] font-semibold text-amber-400 flex items-center space-x-1 animate-pulse">
                            <Clock className="h-3 w-3 animate-spin" />
                            <span>กำลังวาดรูป ({generatedCount}/{project.stickersCount})</span>
                          </span>
                        )}
                        {project.status === 'FAILED' && (
                          <span className="rounded-full bg-red-500/10 border border-red-500/20 px-2.5 py-1 text-[10px] font-semibold text-red-400 flex items-center space-x-1">
                            <AlertCircle className="h-3 w-3" />
                            <span>ขัดข้อง</span>
                          </span>
                        )}
                      </div>

                      {/* Title & Concept */}
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors duration-200 truncate">
                          {project.name}
                        </h3>
                        <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                          แนวคิด: &quot;{project.concept}&quot;
                        </p>
                      </div>

                      {/* Tech details */}
                      <div className="grid grid-cols-2 gap-2 rounded-lg bg-white/5 p-3 text-xs border border-white/5">
                        <div className="flex flex-col">
                          <span className="text-neutral-500 text-[10px] font-medium uppercase tracking-wider">สไตล์ศิลปะ</span>
                          <span className="text-neutral-300 font-semibold truncate capitalize">{project.style}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-neutral-500 text-[10px] font-medium uppercase tracking-wider">อารมณ์ธีม</span>
                          <span className="text-neutral-300 font-semibold truncate capitalize">{project.mood}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="border-t border-white/5 p-4 bg-white/[0.01] flex items-center justify-between rounded-b-2xl">
                      <Link
                        href={`/projects/${project.id}`}
                        className="text-xs font-semibold text-neutral-400 group-hover:text-white flex items-center space-x-1.5 transition-colors duration-200"
                      >
                        <ImageIcon className="h-4 w-4" />
                        <span>จัดการรูป / แก้ไขคำ</span>
                      </Link>

                      {project.status === 'COMPLETED' && zipExport && (
                        <a
                          href={zipExport.zipUrl}
                          download
                          className="flex items-center space-x-1 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 px-3 py-1.5 text-xs font-bold text-violet-300 transition-all duration-200"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>โหลด ZIP</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
