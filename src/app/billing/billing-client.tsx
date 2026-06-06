'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/shared/navbar';
import { CreditCard, Sparkles, Check, Coins, ShieldCheck, Loader2 } from 'lucide-react';

export default function BillingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [user, setUser] = useState<{ name: string; email: string; role: string; credits: number } | null>(null);

  // Fetch current user details
  const fetchUser = async () => {
    try {
      const userRes = await fetch('/api/projects');
      if (userRes.ok) {
        setUser({ name: 'User', email: 'user@stickerai.com', role: 'USER', credits: 20 });
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchUser();
    
    // Check if redirect has mock success info
    const mockSuccess = searchParams.get('mock_success');
    const plan = searchParams.get('plan');
    if (mockSuccess && plan) {
      handleMockCheckout(plan);
    }
  }, [searchParams]);

  const handleMockCheckout = async (planType: string) => {
    setLoading(planType);
    setSuccessMsg('');
    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planType,
          mockSuccess: true, // Triggers instant DB additions in the API
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg(`จำลองการชำระเงินสำเร็จ! เพิ่มเครดิตสำหรับแพ็กเกจ: ${planType} เรียบร้อยแล้ว`);
      router.refresh();
      router.push('/billing');
    } catch (err: any) {
      alert(err.message || 'การชำระเงินจำลองล้มเหลว');
    } finally {
      setLoading(null);
    }
  };

  const handlePurchase = async (planType: string) => {
    setLoading(planType);
    setSuccessMsg('');

    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planType }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถเริ่มต้นระบบชำระเงินได้');
      }

      window.location.href = data.url;
    } catch (err: any) {
      alert(err.message || 'การเริ่มต้นชำระเงินล้มเหลว');
      setLoading(null);
    }
  };

  const subscriptionPlans = [
    {
      id: 'PRO',
      name: 'แพ็กเกจ Pro (Pro Pack)',
      price: '฿299',
      period: '/เดือน',
      credits: '100 เครดิต',
      desc: 'เหมาะสำหรับนักออกแบบสติกเกอร์และไมโครอินฟลูเอนเซอร์',
      features: [
        'รับ 100 เครดิตสำหรับการสร้างสติกเกอร์ทุกเดือน',
        'ระบบ Seed ช่วยควบคุมลักษณะตัวละครให้สม่ำเสมอขั้นสูง',
        'ดาวน์โหลดไฟล์ PNG โปร่งใสความละเอียดสูง',
        'รวบรวมและสร้างไฟล์ ZIP พร้อมใช้งานบน LINE Store',
        'ความเร็วคิวการสร้างสติกเกอร์ระดับมาตรฐาน',
      ],
    },
    {
      id: 'STUDIO',
      name: 'แพ็กเกจ Studio (Studio Creator)',
      price: '฿899',
      period: '/เดือน',
      credits: '500 เครดิต',
      desc: 'เหมาะสำหรับเอเจนซี่และครีเอเตอร์ดิจิทัลมืออาชีพ',
      features: [
        'รับ 500 เครดิตสำหรับการสร้างสติกเกอร์ทุกเดือน',
        'ใช้งานโมเดล Flux Schnell + SDXL + DALL-E',
        'สิทธิ์คิวความเร็วสูงพิเศษสำหรับการสร้างรูปภาพ',
        'บายพาสการจำกัดสิทธิ์และปรับแต่งเลย์เอาต์พิเศษ',
        'การสนับสนุนและการเข้าถึง API โดยตรง',
      ],
    },
  ];

  const creditPacks = [
    {
      id: 'CREDIT_50',
      name: 'แพ็กเกจเสริม 50 เครดิต',
      price: '฿99',
      desc: 'เติม 50 เครดิตเข้าสู่ยอดคงเหลือของคุณทันที ไม่มีวันหมดอายุ',
    },
    {
      id: 'CREDIT_100',
      name: 'แพ็กเกจเสริม 100 เครดิต',
      price: '฿189',
      desc: 'เติม 100 เครดิตเข้าสู่ยอดคงเหลือของคุณทันที ประหยัด 20%',
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-violet-500/30">
      <Navbar user={user} />

      <main className="flex-1 mx-auto max-w-6xl w-full px-6 py-10 space-y-10">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
            เลือกแพ็กเกจและเครดิตของคุณ
          </h1>
          <p className="text-neutral-400 text-sm">
            เติมเครดิตหรือสมัครสมาชิกรายเดือนเพื่อเริ่มใช้งาน ครีเอเตอร์สามารถสร้างชุดสติกเกอร์ที่สอดคล้องกัน 40 ลายพร้อมระบบลบพื้นหลังอัตโนมัติ
          </p>
        </div>

        {successMsg && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-center text-sm font-semibold text-emerald-400 flex items-center justify-center space-x-2 max-w-2xl mx-auto">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Pricing Subscriptions */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-violet-400" />
            <span>สมัครสมาชิกรายเดือน</span>
          </h2>

          <div className="grid gap-8 md:grid-cols-2">
            {subscriptionPlans.map((plan) => (
              <div
                key={plan.id}
                className="glass relative rounded-2xl border border-white/5 p-6 md:p-8 flex flex-col justify-between hover:border-violet-500/20 transition-all duration-300 shadow-md"
              >
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                    <p className="text-neutral-400 text-xs leading-relaxed">{plan.desc}</p>
                  </div>

                  <div className="flex items-baseline space-x-1">
                    <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                    <span className="text-neutral-500 text-sm">{plan.period}</span>
                  </div>

                  <div className="flex items-center space-x-2 rounded-lg bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 w-fit">
                    <Coins className="h-4 w-4 text-violet-400" />
                    <span className="text-xs font-bold text-violet-300">{plan.credits}</span>
                  </div>

                  <ul className="space-y-3 pt-4 border-t border-white/5">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start space-x-2.5 text-xs text-neutral-300">
                        <Check className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handlePurchase(plan.id)}
                  disabled={loading !== null}
                  className="mt-8 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-3 text-sm font-bold text-white hover:opacity-90 transition-all duration-200"
                >
                  {loading === plan.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span>สมัครสมาชิกตอนนี้</span>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Credit Packs */}
        <section className="space-y-6 pt-6">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <CreditCard className="h-5 w-5 text-violet-400" />
            <span>ซื้อเครดิตเสริมแบบครั้งเดียว</span>
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            {creditPacks.map((pack) => (
              <div
                key={pack.id}
                className="glass rounded-xl border border-white/5 p-6 flex items-center justify-between hover:border-violet-500/20 transition-all duration-300 shadow-sm"
              >
                <div className="space-y-2">
                  <h3 className="text-md font-bold text-white">{pack.name}</h3>
                  <p className="text-neutral-400 text-xs">{pack.desc}</p>
                  <div className="text-lg font-bold text-violet-300 flex items-center space-x-1.5">
                    <Coins className="h-4 w-4 text-violet-400" />
                    <span>{pack.price}</span>
                  </div>
                </div>

                <button
                  onClick={() => handlePurchase(pack.id)}
                  disabled={loading !== null}
                  className="rounded-lg bg-white/10 hover:bg-white/15 px-4 py-2 text-xs font-semibold text-white border border-white/10 transition-all duration-200"
                >
                  {loading === pack.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <span>ซื้อเครดิต</span>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
