import Link from 'next/link';
import { Sparkles, ArrowRight, CheckCircle, Download, Zap, ImageIcon, ShieldCheck, Coins, CreditCard, Check } from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      title: 'คุมธีมตัวละครหน้าเดิม',
      desc: 'ระบบ Seed ล็อกโครงหน้า เสื้อผ้า และโทนสีของตัวละครให้เหมือนกันทั้ง 40 ลายสติกเกอร์',
      icon: ShieldCheck,
    },
    {
      title: 'ลบพื้นหลังอัจฉริยะ',
      desc: 'ลบพื้นหลังออกอัตโนมัติ เจาะไฟล์เป็น PNG โปร่งใสคมชัดในพริบตา',
      icon: ImageIcon,
    },
    {
      title: 'ขนาดตรงตามสเปก LINE',
      desc: 'ตั้งขนาดรูปสติกเกอร์ ภาพหลัก และภาพแท็บไอคอน ส่งออกเป็นไฟล์ ZIP พร้อมขายทันที',
      icon: Download,
    },
    {
      title: 'คำบรรยาย AI ยอดฮิต',
      desc: 'แต่งคำพูดประกอบสติกเกอร์ภาษาไทย วัยรุ่นสุดกวน คำติดปาก หรือภาษาอังกฤษ/ญี่ปุ่นได้หมด',
      icon: Zap,
    },
  ];

  const steps = [
    { 
      step: '01', 
      title: '1. พิมพ์ไอเดียและเลือกสไตล์การ์ตูน', 
      desc: 'พิมพ์คำสั้นๆ เช่น "แมวอ้วนอารมณ์ดี" และเลือกสไตล์ที่ต้องการ (เช่น สไตล์เวกเตอร์คิ้วท์ๆ หรือ 3D นุ่มนิ่ม)' 
    },
    { 
      step: '02', 
      title: '2. ระบบ AI จะเขียนท่าทางและวาดให้ 40 รูป', 
      desc: 'AI จะช่วยคิดท่าทางและคำพูดน่ารักๆ ที่นิยมใช้ส่งแชท จากนั้นวาดการ์ตูนที่หน้าตาและสีผิวเหมือนกันทั้งเซ็ต พร้อมลบพื้นหลังโปร่งใสให้อัตโนมัติ' 
    },
    { 
      step: '03', 
      title: '3. ดาวน์โหลด ZIP ส่งขึ้นร้านค้า LINE ได้เลย!', 
      desc: 'ระบบจะปรับสเกลขนาดและระยะขอบของรูปสติกเกอร์ให้ตรงกับกฎเกณฑ์ของ LINE Store เป๊ะๆ แล้วรวมเป็นไฟล์ ZIP ให้คุณดาวน์โหลดไปกดส่งเปิดร้านค้าสร้างรายได้ได้ทันที!' 
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col overflow-hidden selection:bg-violet-500/30">
      {/* Background neon elements */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-fuchsia-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[20%] h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="glass sticky top-0 z-50 w-full border-b border-white/5 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-500 shadow-lg glow-purple">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-xl font-bold tracking-tight text-transparent">
              StickerAI Studio
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/login"
              className="text-sm font-semibold text-neutral-300 hover:text-white transition-colors duration-150"
            >
              เข้าสู่ระบบ
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all duration-150 hover:opacity-90 glow-purple"
            >
              เริ่มต้นใช้งานฟรี
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-7xl w-full px-6 pt-16 pb-12">
        <div className="grid gap-12 lg:grid-cols-12 items-center">
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left flex flex-col items-center lg:items-start">
            <div className="inline-flex items-center space-x-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 shadow-sm">
              <Sparkles className="h-4 w-4 text-violet-400 animate-pulse" />
              <span className="text-xs font-bold text-violet-300">ทำงานด้วย AI DALL·E 3 & Flux ล่าสุด</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-white">
              สร้างสติกเกอร์ LINE <br />
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                สุดน่ารักด้วย AI มืออาชีพ
              </span>
            </h1>

            <p className="text-neutral-300 text-sm sm:text-md max-w-xl leading-relaxed">
              ไม่ต้องวาดรูปเอง! เพียงพิมพ์ไอเดียสั้นๆ ระบบ AI จะช่วยออกแบบสติกเกอร์ครบเซ็ต 40 ลาย คุมสีหน้าตัวละครเดียวกัน ลบพื้นหลังโปร่งใส และประกอบไฟล์ ZIP อัปโหลดขายขึ้นร้านค้าได้ทันทีใน 5 นาที
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-md">
              <Link
                href="/register"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-8 py-4 text-md font-bold text-white shadow-xl shadow-violet-600/20 hover:opacity-90 active:scale-[0.98] transition-all duration-200 glow-purple"
              >
                <span>เริ่มสร้างสติกเกอร์ฟรี</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-8 py-4 text-md font-bold text-neutral-300 hover:text-white transition-all duration-200"
              >
                <span>แดชบอร์ดจัดการ</span>
              </Link>
            </div>
          </div>

          {/* Right Hero Image Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="glass relative overflow-hidden rounded-3xl border border-white/10 p-2 shadow-2xl glow-purple hover:border-violet-500/20 transition-all duration-300 max-w-md w-full animate-in fade-in zoom-in-95 duration-500">
              <div className="absolute top-4 left-4 rounded-full bg-violet-600/90 px-3 py-1 text-[10px] font-bold text-white shadow-md backdrop-blur-sm z-10 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 animate-spin" />
                <span>ตัวช่วยสร้างสติกเกอร์ไลน์อัจฉริยะ</span>
              </div>
              <img
                src="/hero_app_showcase.png"
                alt="หน้าตาแอปพลิเคชันสร้างสติกเกอร์ไลน์น่ารักด้วย AI"
                className="w-full h-auto rounded-2xl object-cover hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Grid Features */}
      <section className="relative z-10 mx-auto max-w-6xl w-full px-6 py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="glass rounded-2xl border border-white/5 p-6 hover:border-violet-500/10 hover:bg-white/[0.02] transition-all duration-200"
              >
                <div className="rounded-xl bg-violet-500/10 border border-violet-500/20 p-2.5 w-fit">
                  <Icon className="h-5 w-5 text-violet-400" />
                </div>
                <h3 className="text-md font-bold text-white mt-4">{f.title}</h3>
                <p className="text-xs text-neutral-400 mt-2 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow Steps */}
      <section className="relative z-10 mx-auto max-w-5xl w-full px-6 py-16 border-t border-white/5 space-y-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center tracking-tight text-white">
          ขั้นตอนการทำงานง่ายๆ
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={i} className="flex flex-col space-y-4">
              <span className="text-4xl font-extrabold bg-gradient-to-r from-violet-500 to-fuchsia-400 bg-clip-text text-transparent">
                {s.step}
              </span>
              <h3 className="text-md font-bold text-white">{s.title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing & Mockup Showcase */}
      <section className="relative z-10 mx-auto max-w-6xl w-full px-6 py-16 border-t border-white/5 space-y-12">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            เลือกแพ็กเกจที่เหมาะกับคุณ
          </h2>
          <p className="text-neutral-400 text-sm">
            คุ้มค่าด้วยแผนสมาชิกรายเดือนเพื่อเริ่มสร้าง หรือเติมเครดิตตามต้องการโดยไม่มีข้อผูกมัด
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 items-center">
          {/* Mockup Showcase Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="glass overflow-hidden rounded-2xl border border-white/10 p-2 shadow-2xl glow-purple hover:border-violet-500/20 transition-all duration-300">
              <img
                src="/sticker_mockup_showcase.png"
                alt="ตัวอย่างการสร้างชุดสติกเกอร์ที่มีคาแรกเตอร์คุมธีมหน้าเดียวกันด้วย AI"
                className="w-full h-auto rounded-xl object-cover"
              />
            </div>
            <div className="text-center md:text-left space-y-1 px-2">
              <span className="text-xs font-bold text-violet-300 flex items-center justify-center md:justify-start gap-1">
                <Sparkles className="h-3.5 w-3.5" /> ภาพวาดจากระบบ AI จริง
              </span>
              <p className="text-[11px] text-neutral-500 leading-relaxed">
                ตัวอย่างผลลัพธ์ของเซ็ตคาแรกเตอร์หมาส้ม/แมวส้มที่สร้างขึ้นด้วยตัวเลือก “คุมสัดส่วนสีกายภาพตัวละคร (Seed)” ของระบบ ช่วยประหยัดเวลาการออกแบบของคุณ
              </p>
            </div>
          </div>

          {/* Pricing Plans Column */}
          <div className="lg:col-span-7 space-y-8">
            {/* Monthly Plans */}
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Pro Pack */}
              <div className="glass rounded-xl border border-white/5 p-6 flex flex-col justify-between hover:border-violet-500/10 transition-all duration-200">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-md font-bold text-white">แพ็กเกจ Pro</h3>
                    <p className="text-[11px] text-neutral-400 mt-1">สำหรับครีเอเตอร์เริ่มต้นสร้างแบรนด์</p>
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-3xl font-extrabold text-white">฿299</span>
                    <span className="text-neutral-500 text-xs">/เดือน</span>
                  </div>
                  <div className="inline-flex items-center space-x-1.5 rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold text-violet-300">
                    <Coins className="h-3 w-3" />
                    <span>รับ 100 เครดิต / เดือน</span>
                  </div>
                  <ul className="space-y-2 text-[11px] text-neutral-300 border-t border-white/5 pt-3">
                    <li className="flex items-center space-x-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                      <span>ระบบ Seed ล็อกหน้าตาตัวละคร</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                      <span>ลบพื้นหลังโปร่งใสระดับสูง</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                      <span>รวมไฟล์ ZIP พร้อมอัปโหลด LINE</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/register"
                  className="mt-6 flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500 py-2.5 text-xs font-bold text-white hover:opacity-90 transition-all duration-200"
                >
                  สมัครแพ็กเกจ Pro
                </Link>
              </div>

              {/* Studio Pack */}
              <div className="glass relative rounded-xl border border-violet-500/20 bg-violet-950/5 p-6 flex flex-col justify-between hover:border-violet-500/40 transition-all duration-200">
                <div className="absolute -top-3 right-4 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-3 py-0.5 text-[9px] font-bold text-white shadow-md uppercase tracking-wider">
                  แนะนำสุดคุ้ม
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-md font-bold text-white">แพ็กเกจ Studio</h3>
                    <p className="text-[11px] text-neutral-400 mt-1">สำหรับเอเจนซี่และทีมงานมืออาชีพ</p>
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-3xl font-extrabold text-white">฿899</span>
                    <span className="text-neutral-500 text-xs">/เดือน</span>
                  </div>
                  <div className="inline-flex items-center space-x-1.5 rounded-full bg-violet-500/15 px-2.5 py-1 text-[10px] font-bold text-violet-300 border border-violet-500/20">
                    <Coins className="h-3 w-3" />
                    <span>รับ 500 เครดิต / เดือน</span>
                  </div>
                  <ul className="space-y-2 text-[11px] text-neutral-300 border-t border-white/5 pt-3">
                    <li className="flex items-center space-x-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                      <span>โมเดล AI Flux, SDXL และ DALL-E</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                      <span>คิวประมวลผลด่วนพิเศษ</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                      <span>ทีมงานซัพพอร์ตคอยช่วยเหลือ</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/register"
                  className="mt-6 flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500 py-2.5 text-xs font-bold text-white hover:opacity-90 transition-all duration-200"
                >
                  สมัครแพ็กเกจ Studio
                </Link>
              </div>
            </div>

            {/* Credit Booster Packs */}
            <div className="glass rounded-xl border border-white/5 p-6 space-y-4">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <CreditCard className="h-4.5 w-4.5 text-violet-400" />
                  <span>แพ็กเกจเสริมเติมเครดิตแบบครั้งเดียว</span>
                </h4>
                <p className="text-[11px] text-neutral-400 mt-1">ไม่มีข้อผูกมัด เครดิตไม่มีวันหมดอายุ เหมาะสำหรับการลองใช้งานเบื้องต้น</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg bg-white/5 p-3 border border-white/5">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-white">เติมเครดิตเสริม +50 เครดิต</span>
                    <p className="text-[10px] text-neutral-500">สร้างรูปสติกเกอร์ลายหลักได้ 1 ชุดใหญ่</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-violet-300 block">฿99</span>
                    <Link href="/register" className="text-[10px] text-violet-400 hover:text-violet-300 font-semibold underline">ซื้อเลย</Link>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-white/5 p-3 border border-white/5">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-white">เติมเครดิตเสริม +100 เครดิต</span>
                    <p className="text-[10px] text-neutral-500">สร้างได้ 2 ชุดใหญ่ (ประหยัดกว่า 20%)</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-violet-300 block">฿189</span>
                    <Link href="/register" className="text-[10px] text-violet-400 hover:text-violet-300 font-semibold underline">ซื้อเลย</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-6 mt-auto">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <span>&copy; 2026 StickerAI Studio. สงวนลิขสิทธิ์ทั้งหมด.</span>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-neutral-300">นโยบายความเป็นส่วนตัว</a>
            <a href="#" className="hover:text-neutral-300">ข้อกำหนดการใช้งาน</a>
            <a href="#" className="hover:text-neutral-300">ระเบียบ LINE Creator</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
