'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/shared/navbar';
import { Sparkles, ArrowRight, Loader2, Info, Compass, HelpCircle } from 'lucide-react';

export default function GeneratePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [concept, setConcept] = useState('');
  const [style, setStyle] = useState('flat-vector');
  const [mood, setMood] = useState('funny');
  const [language, setLanguage] = useState('th');
  const [model, setModel] = useState('dalle');
  const [count, setCount] = useState(40);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          concept,
          style,
          mood,
          language,
          count,
          model,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create project');
      }

      router.push(`/projects/${data.projectId}`);
    } catch (err: any) {
      setError(err.message || 'Failed to initialize project generation');
      setLoading(false);
    }
  };

  const styleOptions = [
    { id: 'flat-vector', name: 'สติกเกอร์เวกเตอร์แบนราบ (Flat Vector)', desc: 'เส้นขอบหนา สีสันสดใส ลบลายขอบง่าย เหมาะเป็นสติกเกอร์' },
    { id: 'kawaii-chibi', name: 'อนิเมะจิบิสุดน่ารัก (Kawaii Chibi)', desc: 'ตาโตน่ารัก สไตล์อนิเมะยอดฮิตของญี่ปุ่น' },
    { id: '3d-clay', name: 'ดินน้ำมันสามมิติ (3D Clay)', desc: 'มีมิติด้านแสงเงา ดูนุ่มๆ สไตล์ดินน้ำมัน' },
    { id: 'retro-pixel', name: 'พิกเซลย้อนยุค (Retro 8-Bit)', desc: 'ลายเส้นพิกเซลย้อนยุค สไตล์ตู้เกมยุค 80-90' },
  ];

  const moodOptions = [
    { id: 'funny', name: 'ตลก / มีมกวนๆ' },
    { id: 'cute', name: 'น่ารัก / อบอุ่น' },
    { id: 'sarcastic', name: 'ประชดประชัน / ขำแห้ง' },
    { id: 'cool', name: 'เท่ๆ / ชิคๆ' },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-violet-500/30">
      <Navbar user={{ name: 'User', email: 'user@stickerai.com', role: 'USER', credits: 20 }} />

      <main className="flex-1 mx-auto max-w-4xl w-full px-6 py-10">
        <div className="space-y-2 mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
            เครื่องมือช่วยสร้างสติกเกอร์ AI
          </h1>
          <p className="text-neutral-400 text-sm">
            กรอกแนวคิดตัวละครของคุณ จากนั้นระบบ AI จะคิดท่าทาง คำพูดตลกๆ และควบคุมหน้าตาของสติกเกอร์ให้ตรงกันทั้งเซ็ตอัตโนมัติ
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-center text-sm font-medium text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Basic details */}
          <div className="glass rounded-2xl border border-white/5 p-6 md:p-8 space-y-6">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-white/5 pb-4">
              <Compass className="h-5 w-5 text-violet-400" />
              <span>1. แนวคิดและเอกลักษณ์ตัวละคร</span>
            </h2>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400">ชื่อโปรเจกต์สติกเกอร์</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น สติกเกอร์น้องหมีนำโชค"
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-violet-500 focus:bg-white/10 focus:outline-none transition-all duration-200"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400 flex items-center justify-between">
                  <span>รายละเอียดตัวละคร (พิมพ์คำบอกเล่า)</span>
                  <span className="text-[10px] text-violet-400">คุมตัวละคร (Seed)</span>
                </label>
                <input
                  type="text"
                  required
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="เช่น หมาสีส้มอ้วนๆ ผูกโบว์สีฟ้าที่คอ"
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-violet-500 focus:bg-white/10 focus:outline-none transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Style & Mood */}
          <div className="glass rounded-2xl border border-white/5 p-6 md:p-8 space-y-6">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-white/5 pb-4">
              <Sparkles className="h-5 w-5 text-violet-400" />
              <span>2. สไตล์ศิลปะและคำบรรยาย</span>
            </h2>

            <div className="space-y-3">
              <label className="text-xs font-semibold text-neutral-400">เลือกสไตล์ลายเส้นศิลปะ</label>
              <div className="grid gap-4 sm:grid-cols-2">
                {styleOptions.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setStyle(opt.id)}
                    className={`rounded-xl border p-4 cursor-pointer transition-all duration-200 ${
                      style === opt.id
                        ? 'border-violet-500 bg-violet-500/5 shadow-md shadow-violet-500/10'
                        : 'border-white/5 bg-white/[0.02] hover:border-white/15'
                    }`}
                  >
                    <h3 className="text-sm font-bold text-white">{opt.name}</h3>
                    <p className="text-xs text-neutral-400 mt-1">{opt.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 pt-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400">อารมณ์และคำพูดของชุดสติกเกอร์</label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0c0c0e] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-all duration-200"
                >
                  {moodOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400">ภาษาของคำบรรยายสติกเกอร์</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0c0c0e] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-all duration-200"
                >
                  <option value="th">ภาษาไทย (เน้นคำมีม คำยอดฮิตวัยรุ่น)</option>
                  <option value="en">ภาษาอังกฤษ (คำขำขัน คุยง่ายใช้ทุกวัน)</option>
                  <option value="ja">ภาษาญี่ปุ่น (สไตล์คิ้วท์ๆ แบบญี่ปุ่น)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Tech Engine & Size */}
          <div className="glass rounded-2xl border border-white/5 p-6 md:p-8 space-y-6">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-white/5 pb-4">
              <HelpCircle className="h-5 w-5 text-violet-400" />
              <span>3. รุ่นโมเดล AI และจำนวนชิ้นสติกเกอร์</span>
            </h2>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400">โมเดล AI วาดรูป</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0c0c0e] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-all duration-200"
                >
                  <option value="dalle">DALL·E 3 (วาดขอบคมตัดสีง่าย)</option>
                  <option value="flux">Flux Schnell (เก็บรายละเอียดความสมจริงสูง)</option>
                  <option value="sdxl">SDXL Engine (สไตล์คลาสสิกหลากหลาย)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400">จำนวนชิ้นสติกเกอร์</label>
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/10 bg-[#0c0c0e] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-all duration-200"
                >
                  <option value="10">ชุดสติกเกอร์ 10 ชิ้น</option>
                  <option value="20">ชุดสติกเกอร์ 20 ชิ้น</option>
                  <option value="40">ชุดสติกเกอร์ 40 ชิ้น (แนะนำสำหรับลงขาย)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400">หักเครดิตที่ใช้สร้าง</label>
                <div className="w-full rounded-lg border border-violet-500/10 bg-violet-500/5 px-4 py-3 text-sm text-violet-300 font-bold flex items-center justify-between">
                  <span>หักยอดเครดิต</span>
                  <span>1 เครดิต</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-xs text-neutral-400 flex flex-col space-y-3">
              <div className="flex items-start space-x-2.5">
                <Info className="h-4.5 w-4.5 text-neutral-500 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  StickerAI Studio ทำงานโดยระบบการประมวลผลพื้นหลังแบบแยกส่วน เมื่อกดสร้างแล้ว AI จะเริ่มเขียนแผนภาพอารมณ์ คุณสามารถปิดเบราว์เซอร์หรือสลับหน้าจอได้ ระบบจะสร้างภาพ ตัดขอบขาวให้โปร่งใส และประกอบ ZIP ให้คุณดาวน์โหลดได้อัตโนมัติเมื่อสร้างเสร็จสิ้น
                </p>
              </div>
              <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3 text-[11px] text-violet-300 flex items-start space-x-2">
                <Sparkles className="h-4 w-4 text-violet-400 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>ข้อชี้แจงสำหรับสมาชิกทดลองใช้ฟรี:</strong> หากคุณยังไม่ได้สมัครแพ็กเกจสมาชิกรายเดือน ระบบจะจำกัดการวาดสติกเกอร์ไว้ที่ <strong>5 ภาพต่อแพ็กเกจ</strong> โดยอัตโนมัติ เพื่อวัตถุประสงค์ในการทดลองคุณภาพผลงาน หากต้องการเซ็ตเต็ม 40 ภาพเพื่อส่งขายจริงบน LINE Store โปรดชำระเงินอัปเดตแพ็กเกจสมาชิกของคุณ
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-4 text-md font-bold text-white shadow-xl shadow-violet-600/10 hover:opacity-90 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 glow-purple"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                <span>กำลังขยายแนวคิดเป็น 40 อารมณ์ และสร้าง Seed ตัวละครคุมธีม...</span>
              </>
            ) : (
              <>
                <span>กดปุ่มเริ่มสร้างสติกเกอร์ AI</span>
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
