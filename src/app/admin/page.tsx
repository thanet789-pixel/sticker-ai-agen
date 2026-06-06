import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Navbar from '@/components/shared/navbar';
import { redirect } from 'next/navigation';
import {
  Users,
  Image as ImageIcon,
  Activity,
  Coins,
  ShieldAlert,
  Server,
  DollarSign,
} from 'lucide-react';

export const revalidate = 0; // Disable caching for the Admin dashboard

export default async function AdminPage() {
  const user = await getSessionUser();

  // Route protection: only allow admin users
  if (!user || user.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  // Calculate statistics
  const totalUsers = await db.user.count();
  const totalProjects = await db.project.count();
  const totalStickers = await db.sticker.count();
  
  const generatedStickers = await db.sticker.count({
    where: { status: 'GENERATED' },
  });

  const failedStickers = await db.sticker.count({
    where: { status: 'FAILED' },
  });

  const sumUserCredits = await db.user.aggregate({
    _sum: {
      credits: true,
    },
  });

  const totalCredits = sumUserCredits._sum.credits || 0;

  // Retrieve logs
  const logs = await db.log.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: {
      user: {
        select: { email: true },
      },
    },
  });

  // Cost estimates: OpenAI chat breakdown ($0.005) + DALL-E 3 image generation ($0.04)
  const estimatedCost = (totalProjects * 0.005) + (generatedStickers * 0.04);

  const stats = [
    { name: 'ผู้ใช้งานทั้งหมด', value: totalUsers, icon: Users, desc: 'ผู้พัฒนาและผู้ใช้งานที่ลงทะเบียน' },
    { name: 'โปรเจกต์ทั้งหมด', value: totalProjects, icon: Server, desc: 'โปรเจกต์ชุดสติกเกอร์' },
    { name: 'สติกเกอร์ที่สร้างแล้ว', value: generatedStickers, icon: ImageIcon, desc: `อัตราสำเร็จ: ${Math.round((generatedStickers / (totalStickers || 1)) * 100)}%` },
    { name: 'เครดิตรวมทั้งหมด', value: totalCredits, icon: Coins, desc: 'ยอดดุลเครดิตที่เปิดใช้งานอยู่' },
    { name: 'ต้นทุน API โดยประมาณ', value: `$${estimatedCost.toFixed(2)}`, icon: DollarSign, desc: 'คำนวณตามอัตราของ OpenAI & DALL-E 3' },
    { name: 'การสร้างรูปภาพล้มเหลว', value: failedStickers, icon: Activity, desc: 'ข้อผิดพลาดหรือเกินการจำกัดการเรียกใช้งาน API' },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-violet-500/30">
      <Navbar user={user} />

      <main className="flex-1 mx-auto max-w-7xl w-full px-6 py-10 space-y-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center space-x-2">
            <ShieldAlert className="h-7 w-7 text-violet-400" />
            <span>แผงควบคุมผู้ดูแลระบบ (Admin Control Panel)</span>
          </h1>
          <p className="text-neutral-400 text-sm">
            ตรวจสอบการใช้งานแพลตฟอร์ม ติดตามความคืบหน้าของงานสร้างสติกเกอร์ และดูประวัติการทำงานของระบบสดจากฐานข้อมูล
          </p>
        </div>

        {/* Stats Grid */}
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="glass rounded-2xl border border-white/5 p-6 hover:border-violet-500/10 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">{stat.name}</span>
                  <div className="rounded-lg bg-violet-500/10 p-2 border border-violet-500/20">
                    <Icon className="h-5 w-5 text-violet-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-extrabold text-white">{stat.value}</span>
                  <p className="text-[10px] text-neutral-500 mt-1 leading-relaxed">{stat.desc}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Logs Console */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <Activity className="h-5 w-5 text-violet-400" />
            <span>ประวัติระบบแบบเรียลไทม์ (Live System logs)</span>
          </h2>

          <div className="glass rounded-2xl border border-white/5 p-6 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-neutral-400 text-xs font-semibold">
                    <th className="pb-3 w-1/5">วันเวลา (Timestamp)</th>
                    <th className="pb-3 w-1/12">ระดับ (Level)</th>
                    <th className="pb-3 w-1/4">ผู้ใช้งาน (User)</th>
                    <th className="pb-3">ข้อความ (Message)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.01]">
                      <td className="py-3 text-neutral-500">
                        {new Date(log.createdAt).toLocaleString('th-TH')}
                      </td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            log.level === 'ERROR'
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                              : log.level === 'WARN'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}
                        >
                          {log.level}
                        </span>
                      </td>
                      <td className="py-3 text-neutral-400 truncate max-w-[180px]">
                        {log.user?.email || 'System'}
                      </td>
                      <td className="py-3 text-neutral-300 font-mono">
                        {log.message}
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-neutral-500 font-medium">
                        ไม่พบข้อมูลประวัติระบบในฐานข้อมูล
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
