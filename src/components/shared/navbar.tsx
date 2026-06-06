'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LayoutDashboard, Sparkles, CreditCard, ShieldAlert, LogOut, Menu, X, Coins } from 'lucide-react';

interface NavbarProps {
  user: {
    name: string;
    email: string;
    role: string;
    credits: number;
  } | null;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [credits, setCredits] = useState(user?.credits ?? 0);

  useEffect(() => {
    if (user) {
      setCredits(user.credits);
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
      if (res.ok) {
        router.refresh();
        router.push('/login');
      }
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  const navItems = [
    { name: 'แดชบอร์ด', href: '/dashboard', icon: LayoutDashboard },
    { name: 'สร้างสติกเกอร์', href: '/generate', icon: Sparkles },
    { name: 'แพ็กเกจ & เครดิต', href: '/billing', icon: CreditCard },
  ];

  if (user?.role === 'ADMIN') {
    navItems.push({ name: 'ควบคุมแอดมิน', href: '/admin', icon: ShieldAlert });
  }

  return (
    <nav className="glass sticky top-0 z-50 w-full border-b border-white/5 px-6 py-4 transition-all duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-500 shadow-lg glow-purple">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-xl font-bold tracking-tight text-transparent">
            StickerAI Studio
          </span>
        </Link>

        {/* Desktop Navigation */}
        {user ? (
          <div className="hidden items-center space-x-8 md:flex">
            <div className="flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Credit Pill */}
            <div className="flex items-center space-x-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 shadow-sm">
              <Coins className="h-4 w-4 text-violet-400 animate-pulse" />
              <span className="text-xs font-semibold text-violet-300">เหลือ {credits} เครดิต</span>
            </div>

            {/* User Account / Logout */}
            <div className="flex items-center space-x-4 border-l border-white/10 pl-6">
              <div className="flex flex-col text-right">
                <span className="text-sm font-semibold text-white">{user.name}</span>
                <span className="text-[10px] text-neutral-500">{user.email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-neutral-400 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
                title="ออกจากระบบ"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="hidden items-center space-x-4 md:flex">
            <Link
              href="/login"
              className="text-sm font-semibold text-neutral-300 hover:text-white transition-all duration-200"
            >
              เข้าสู่ระบบ
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:opacity-90 glow-purple"
            >
              เริ่มต้นใช้งานฟรี
            </Link>
          </div>
        )}

        {/* Mobile menu button */}
        <div className="flex items-center md:hidden">
          {user && (
            <div className="mr-3 flex items-center space-x-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 shadow-sm">
              <Coins className="h-3.5 w-3.5 text-violet-400" />
              <span className="text-xs font-semibold text-violet-300">{credits}</span>
            </div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg border border-white/10 p-2 text-neutral-400 hover:text-white"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="glass mt-4 rounded-xl border border-white/5 p-4 md:hidden animate-in fade-in slide-in-from-top-5 duration-200">
          {user ? (
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col border-b border-white/10 pb-4">
                <span className="text-sm font-bold text-white">{user.name}</span>
                <span className="text-xs text-neutral-500">{user.email}</span>
              </div>
              <div className="flex flex-col space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center space-x-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/20 transition-all duration-200"
              >
                <LogOut className="h-4 w-4" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-3 pt-2">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="text-center text-sm font-medium text-neutral-300 hover:text-white py-2"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500 py-2.5 text-center text-sm font-semibold text-white shadow-md"
              >
                เริ่มต้นใช้งานฟรี
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
