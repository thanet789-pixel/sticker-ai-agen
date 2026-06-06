'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Navbar from '@/components/shared/navbar';
import {
  ArrowLeft,
  Download,
  RefreshCw,
  Edit2,
  Sparkles,
  Loader2,
  Clock,
  AlertTriangle,
  ChevronRight,
  Info,
} from 'lucide-react';

interface Sticker {
  id: string;
  caption: string | null;
  emotion: string;
  pose: string;
  prompt: string;
  imageUrl: string | null;
  originalImageUrl: string | null;
  status: 'PENDING' | 'PROCESSING' | 'GENERATED' | 'FAILED';
  errorMessage: string | null;
}

interface Project {
  id: string;
  name: string;
  concept: string;
  style: string;
  mood: string;
  language: string;
  stickersCount: number;
  status: 'DRAFT' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  stickers: Sticker[];
  exports: { zipUrl: string }[];
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Editing state
  const [editingSticker, setEditingSticker] = useState<Sticker | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [regeneratingIds, setRegeneratingIds] = useState<Set<string>>(new Set());

  // Fetch project data
  const fetchProject = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const res = await fetch(`/api/projects?id=${projectId}`);
      if (!res.ok) {
        throw new Error('Failed to load project details');
      }
      const data = await res.json();
      setProject(data.project);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject(true);
  }, [projectId]);

  // Dynamic status polling
  useEffect(() => {
    if (!project || project.status !== 'PROCESSING') return;

    const interval = setInterval(() => {
      fetchProject(false);
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, [project?.status]);

  const handleRegenerate = async (stickerId: string, customPrompt?: string) => {
    setRegeneratingIds((prev) => new Set([...prev, stickerId]));
    setEditingSticker(null);

    try {
      const res = await fetch('/api/stickers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stickerId,
          prompt: customPrompt,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to trigger regeneration');
      }

      setTimeout(() => {
        fetchProject(false);
      }, 1000);
    } catch (err: any) {
      alert(err.message || 'Failed to regenerate sticker');
    } finally {
      setRegeneratingIds((prev) => {
        const next = new Set(prev);
        next.delete(stickerId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-violet-500 animate-spin" />
        <p className="text-neutral-400 text-sm">กำลังโหลดหน้าต่างสตูดิโอจัดการรูปภาพสติกเกอร์...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 space-y-4">
        <AlertTriangle className="h-10 w-10 text-red-500" />
        <p className="text-red-400 text-md">{error || 'ไม่พบโปรเจกต์สติกเกอร์ที่ต้องการ'}</p>
        <Link href="/dashboard" className="text-sm text-violet-400 underline hover:text-violet-300">
          กลับสู่แดชบอร์ด
        </Link>
      </div>
    );
  }

  const generatedStickers = project.stickers.filter((s) => s.status === 'GENERATED');
  const progressPercent = Math.round((generatedStickers.length / project.stickersCount) * 100);
  const zipExport = project.exports[0];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-violet-500/30">
      <Navbar user={{ name: 'User', email: 'user@stickerai.com', role: 'USER', credits: 20 }} />

      <main className="flex-1 mx-auto max-w-7xl w-full px-6 py-8 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-neutral-500">
          <Link href="/dashboard" className="hover:text-neutral-300 transition-colors duration-150">
            แดชบอร์ด
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-neutral-300 truncate max-w-[150px]">{project.name}</span>
        </div>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              {project.name}
            </h1>
            <p className="text-xs text-neutral-400 max-w-xl">
              แนวคิดตัวละคร: &quot;{project.concept}&quot; • สไตล์: <span className="capitalize">{project.style}</span> • อารมณ์ธีม: <span className="capitalize">{project.mood}</span>
            </p>
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            {project.status === 'COMPLETED' && zipExport ? (
              <a
                href={zipExport.zipUrl}
                download
                className="w-full md:w-auto flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-violet-600/10 hover:opacity-90 active:scale-[0.98] transition-all duration-200 glow-purple"
              >
                <Download className="h-4.5 w-4.5" />
                <span>ดาวน์โหลดไฟล์ ZIP พร้อมส่งขาย LINE</span>
              </a>
            ) : (
              <button
                disabled
                className="w-full md:w-auto flex items-center justify-center space-x-2 rounded-xl bg-white/5 border border-white/10 px-5 py-3.5 text-xs sm:text-sm font-bold text-neutral-500 cursor-not-allowed"
              >
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>ระบบกำลังจัดทำแพ็กเกจ ZIP...</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress bar if generating */}
        {project.status === 'PROCESSING' && (
          <div className="glass rounded-2xl border border-violet-500/10 bg-violet-500/5 p-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-violet-300 font-bold flex items-center space-x-2">
                <Clock className="h-4.5 w-4.5 animate-spin text-violet-400" />
                <span>AI กำลังวาดสติกเกอร์ทั้งหมด...</span>
              </span>
              <span className="text-neutral-400 font-semibold">
                วาดสำเร็จแล้ว {generatedStickers.length} / {project.stickersCount} ภาพ ({progressPercent}%)
              </span>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="text-[10px] text-neutral-500 flex items-center space-x-2">
              <Info className="h-3.5 w-3.5" />
              <span>ภาพสติกเกอร์กำลังถูกสร้างและตัดพื้นหลังโปร่งใสทีละภาพอย่างต่อเนื่อง หน้านี้จะรีเฟรชอัปเดตอัตโนมัติ</span>
            </div>
          </div>
        )}

        {/* Sticker Pack Grid */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-white">แผ่นงานสติกเกอร์ (Sticker Sheets)</h2>
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {project.stickers.map((sticker) => {
              const isProcessing =
                sticker.status === 'PROCESSING' ||
                sticker.status === 'PENDING' ||
                regeneratingIds.has(sticker.id);

              return (
                <div
                  key={sticker.id}
                  className="glass group relative rounded-xl border border-white/5 overflow-hidden flex flex-col items-center justify-between hover:border-violet-500/10 hover:bg-white/[0.02] transition-all duration-200"
                >
                  {!isProcessing && sticker.status === 'GENERATED' && (
                    <div className="absolute top-2 right-2 md:opacity-0 md:group-hover:opacity-100 opacity-100 transition-opacity duration-200 flex space-x-1 z-10">
                      <button
                        onClick={() => {
                          setEditingSticker(sticker);
                          setEditPrompt(sticker.prompt);
                        }}
                        className="rounded-lg bg-black/60 hover:bg-black border border-white/10 p-1.5 text-neutral-300 hover:text-white"
                        title="แก้ไขคำสั่ง Prompt & วาดใหม่"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleRegenerate(sticker.id)}
                        className="rounded-lg bg-black/60 hover:bg-black border border-white/10 p-1.5 text-neutral-300 hover:text-violet-400"
                        title="สั่งวาดรูปชิ้นนี้ใหม่ทันที"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Sticker Art container */}
                  <div className="flex-1 w-full aspect-square flex items-center justify-center p-4 bg-gradient-to-b from-transparent to-white/[0.01]">
                    {isProcessing ? (
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <Loader2 className="h-6 w-6 text-violet-400 animate-spin" />
                        <span className="text-[10px] text-neutral-500">กำลังวาด...</span>
                      </div>
                    ) : sticker.status === 'FAILED' ? (
                      <div className="flex flex-col items-center justify-center space-y-1 text-center p-2">
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                        <span className="text-[9px] text-red-400 font-semibold">ล้มเหลว</span>
                        <button
                          onClick={() => handleRegenerate(sticker.id)}
                          className="text-[10px] text-violet-400 underline hover:text-violet-300 mt-1"
                        >
                          ลองใหม่
                        </button>
                      </div>
                    ) : (
                      sticker.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={sticker.imageUrl}
                          alt={sticker.caption || 'สติกเกอร์'}
                          className="max-h-full max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                        />
                      )
                    )}
                  </div>

                  {/* Sticker Caption/Label Footer */}
                  <div className="w-full border-t border-white/5 bg-black/40 px-3 py-2.5 text-center flex flex-col items-center justify-center">
                    <span className="text-xs font-extrabold text-neutral-200 truncate max-w-full">
                      {sticker.caption || `ชิ้นที่ #${sticker.id.substring(0, 4)}`}
                    </span>
                    <span className="text-[9px] text-neutral-500 font-medium uppercase mt-0.5 tracking-wider">
                      {sticker.emotion}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Edit Prompt Modal Dialog */}
      {editingSticker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6 backdrop-blur-sm">
          <div className="glass w-full max-w-lg rounded-2xl border border-white/10 p-6 md:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-violet-400" />
                <span>ปรับแต่งคำสั่ง Prompt สำหรับวาดชิ้นนี้</span>
              </h3>
              <p className="text-xs text-neutral-400">
                คุณสามารถปรับเปลี่ยนข้อความภาษาอังกฤษด้านล่างนี้เพื่อสั่งให้ AI เปลี่ยนแปลงท่าทาง ทรงผม เสื้อผ้า หรือของประกอบฉากในเฉพาะลายนี้ได้
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-400">อารมณ์ / ท่าทางดั้งเดิม</label>
              <div className="rounded-lg bg-white/5 p-3 text-xs border border-white/5 text-neutral-300">
                <span className="font-bold text-white">คำพูดประกอบ:</span> &quot;{editingSticker.caption}&quot; • <span className="font-bold text-white">ท่าทาง:</span> {editingSticker.pose}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-400">คำสั่ง Prompt สั่งวาดรูปภาพ</label>
              <textarea
                rows={4}
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none transition-all duration-200 resize-none leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setEditingSticker(null)}
                className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/5"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleRegenerate(editingSticker.id, editPrompt)}
                className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                สั่งวาดรูปใหม่
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
