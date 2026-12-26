import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ASSET_IMAGES } from '../data/properties';
import { BrandLogo } from '../components/common/BrandLogo';
import { SafeImage } from '../components/animations/MotionPrimitives';

const loginSchema = z.object({
  emailOrPhone: z.string().min(4, 'Email yoki telefon raqamini kiriting'),
  password: z.string().min(6, 'Parol kamida 6 belgidan iborat bo‘lsin'),
  remember: z.boolean().optional(),
});

const registerSchema = z.object({
  name: z.string().min(3, 'To‘liq ismingizni kiriting'),
  email: z.string().email('To‘g‘ri email manzil kiriting'),
  phone: z.string().min(7, 'Telefon raqamini kiriting'),
  role: z.enum(['ijarachi', 'uy_egasi']),
  password: z.string().min(6, 'Parol kamida 6 belgidan iborat bo‘lsin'),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export function AuthPage({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const navigate = useNavigate();
  const { loginDemo, registerDemo, pushToast } = useApp();
  const [activeMode, setActiveMode] = useState<'login' | 'register'>(mode);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shake, setShake] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { emailOrPhone: '', password: '', remember: true },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '+998 ', role: 'ijarachi', password: '' },
  });

  const triggerShake = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 460);
  };

  const onLoginSubmit = (data: LoginValues) => {
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      loginDemo(data.emailOrPhone);
      window.setTimeout(() => navigate('/dashboard'), 650);
    }, 550);
  };

  const onRegisterSubmit = (data: RegisterValues) => {
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      registerDemo({
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
      });
      window.setTimeout(() => navigate('/dashboard'), 650);
    }, 550);
  };

  const handleDemoGoogle = () => {
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      loginDemo('google-demo@ijaranazorat.uz', 'Demo Google Foydalanuvchi', true);
      window.setTimeout(() => navigate('/dashboard'), 550);
    }, 450);
  };

  const handleForgotSubmit = () => {
    if (!forgotEmail.trim()) return;
    pushToast({
      title: 'Tiklash havolasi yuborildi (demo)',
      description: 'Haqiqiy email xizmati ulanmagan.',
      variant: 'info',
    });
    setForgotOpen(false);
    setForgotEmail('');
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      {/* Left Cinematic Split */}
      <div className="relative hidden overflow-hidden bg-[#0B1220] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <SafeImage
          src={ASSET_IMAGES.facade}
          alt="Toshkent zamonaviy bino fasadi"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/45 to-[#0B1220]/60" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 font-display text-xl font-bold text-white">
            <BrandLogo size={32} />
            <span>IjaraNazorat</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Bosh sahifa
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-md text-white"
        >
          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight">
            E’lonlaringiz, sevimlilar va shartnomalar bir joyda.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Ushbu kirish va ro‘yxatdan o‘tish tizimi demo rejimda localStorage orqali ishlaydi.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-md">
              <p className="font-display text-2xl font-bold tabular-nums">12+</p>
              <p className="text-xs text-slate-300">Demo ijara e’lonlari</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-md">
              <p className="font-display text-2xl font-bold tabular-nums">6 ta</p>
              <p className="text-xs text-slate-300">Viloyat va tumanlar</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Right Auth Form Split */}
      <div className="flex flex-col justify-center bg-[#F8FAFC] px-5 py-12 sm:px-10 lg:col-span-6 dark:bg-[#0B1220]">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2 font-display text-lg font-bold">
              <BrandLogo size={26} />
              IjaraNazorat
            </Link>
            <Link to="/" className="text-xs font-medium text-[#64748B]">
              Orqaga
            </Link>
          </div>

          <div className="mb-6 inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 dark:border-slate-800 dark:bg-[#101D32]">
            <button
              type="button"
              onClick={() => {
                setActiveMode('login');
                setSuccess(false);
              }}
              className={`rounded-lg px-5 py-2 text-xs font-semibold transition-colors ${
                activeMode === 'login'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#101D32] dark:text-slate-300'
              }`}
            >
              Kirish
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveMode('register');
                setSuccess(false);
              }}
              className={`rounded-lg px-5 py-2 text-xs font-semibold transition-colors ${
                activeMode === 'register'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#101D32] dark:text-slate-300'
              }`}
            >
              Ro‘yxatdan o‘tish
            </button>
          </div>

          <motion.div
            className={`rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-xl shadow-[#101D32]/5 dark:border-slate-800 dark:bg-[#101D32] ${
              shake ? 'animate-shake' : ''
            }`}
          >
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="py-12 text-center"
                >
                  <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
                  <h2 className="mt-4 font-display text-2xl font-bold">Muvaffaqiyatli!</h2>
                  <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                    Shaxsiy kabinetga yo‘naltirilmoqda...
                  </p>
                </motion.div>
              ) : activeMode === 'login' ? (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={loginForm.handleSubmit(onLoginSubmit, triggerShake)}
                  className="space-y-4"
                >
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#101D32] dark:text-white">
                      Hisobga kirish
                    </h1>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                      Demo rejim: istalgan email va 6+ belgili parol bilan kirishingiz mumkin.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Email yoki telefon
                    </label>
                    <input
                      type="text"
                      placeholder="sardor@example.uz"
                      {...loginForm.register('emailOrPhone')}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none transition-colors focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                    {loginForm.formState.errors.emailOrPhone && (
                      <p className="mt-1 text-xs text-rose-500">
                        {loginForm.formState.errors.emailOrPhone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Parol
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        placeholder="••••••"
                        {...loginForm.register('password')}
                        className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pr-10 pl-3.5 text-sm outline-none transition-colors focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label="Parolni ko‘rsatish"
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {loginForm.formState.errors.password && (
                      <p className="mt-1 text-xs text-rose-500">
                        {loginForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2 text-[#64748B] dark:text-slate-400">
                      <input
                        type="checkbox"
                        {...loginForm.register('remember')}
                        className="accent-[#2563EB]"
                      />
                      Esda saqlash
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotOpen((v) => !v)}
                      className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
                    >
                      Parolni unutdingizmi?
                    </button>
                  </div>

                  {forgotOpen && (
                    <div className="flex gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 dark:border-slate-700 dark:bg-[#0B1220]">
                      <input
                        type="email"
                        placeholder="Email manzil"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="h-9 flex-1 rounded-lg bg-white px-2.5 text-xs outline-none dark:bg-[#101D32]"
                      />
                      <button
                        type="button"
                        onClick={handleForgotSubmit}
                        className="rounded-lg bg-[#101D32] px-3 text-xs font-semibold text-white dark:bg-[#2563EB]"
                      >
                        Yuborish
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shine flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Kirish
                  </button>

                  <div className="relative py-1 text-center text-[11px] text-[#64748B]">
                    <span className="bg-white px-2 dark:bg-[#101D32]">yoki</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDemoGoogle}
                    disabled={submitting}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#101D32] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0B1220] dark:text-white dark:hover:bg-slate-800"
                  >
                    Demo Google orqali kirish
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={registerForm.handleSubmit(onRegisterSubmit, triggerShake)}
                  className="space-y-4"
                >
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#101D32] dark:text-white">
                      Ro‘yxatdan o‘tish
                    </h1>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                      Profil localStorage’da saqlanadi — haqiqiy server talab etilmaydi.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      To‘liq ism
                    </label>
                    <input
                      type="text"
                      placeholder="Dilnoza Karimova"
                      {...registerForm.register('name')}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                    {registerForm.formState.errors.name && (
                      <p className="mt-1 text-xs text-rose-500">
                        {registerForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="dilnoza@example.uz"
                        {...registerForm.register('email')}
                        className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                      />
                      {registerForm.formState.errors.email && (
                        <p className="mt-1 text-xs text-rose-500">
                          {registerForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                        Telefon
                      </label>
                      <input
                        type="tel"
                        {...registerForm.register('phone')}
                        className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Rol
                    </label>
                    <select
                      {...registerForm.register('role')}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    >
                      <option value="ijarachi">Ijarachi (uy qidiryapman)</option>
                      <option value="uy_egasi">Uy egasi (e’lon joylashtiraman)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Parol
                    </label>
                    <input
                      type="password"
                      placeholder="Kamida 6 belgi"
                      {...registerForm.register('password')}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                    {registerForm.formState.errors.password && (
                      <p className="mt-1 text-xs text-rose-500">
                        {registerForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shine flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Hisob yaratish
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
