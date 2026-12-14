"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import Logo from "@/components/header/Logo";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { loginUser } from "@/redux-store/slice/authSlice";
import type { AppDispatch } from "@/redux-store";

const schema = z.object({
   email: z.string().email({ message: "Enter a valid email address." }),
   password: z.string().min(8, { message: "Password must be at least 8 characters." }),
});

type LoginFormData = z.infer<typeof schema>;

/** Only allow same-site relative paths, so `next` can't become an open redirect. */
const safeNext = (value: string | null) =>
   value && value.startsWith("/") && !value.startsWith("//") ? value : "/admin";

export default function Login() {
   const [showPassword, setShowPassword] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const dispatch = useDispatch<AppDispatch>();
   const router = useRouter();
   const next = safeNext(useSearchParams().get("next"));

   const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
   } = useForm<LoginFormData>({ resolver: zodResolver(schema) });

   const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
      setError(null);
      try {
         await dispatch(loginUser(data)).unwrap();
         router.replace(next);
      } catch (e) {
         setError(typeof e === "string" ? e : "Sign in failed. Check your email and password.");
      }
   };

   return (
      <div className="relative flex min-h-screen flex-col bg-canvas text-fg">
         <div
            aria-hidden="true"
            className="grid-paper pointer-events-none fixed inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)] opacity-60"
         />

         {/* Minimal top bar */}
         <header className="relative z-10 mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-6">
            <Logo />
            <div className="flex items-center gap-2">
               <Link
                  href="/"
                  className="btn-ghost h-9 px-3 text-[13px]">
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Back to site
               </Link>
               <ThemeToggle />
            </div>
         </header>

         {/* Centered Studio Login Card */}
         <main className="relative z-10 flex flex-1 items-center justify-center px-5 pb-16 pt-6">
            <div className="panel w-full max-w-[400px] p-7 sm:p-8">
               <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-hairline-strong bg-surface-2 text-fg">
                     <Lock className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div>
                     <p className="kicker leading-none">Studio access</p>
                     <h1 className="mt-1 text-[1.375rem] font-semibold leading-tight tracking-[-0.025em] text-fg">
                        Sign in
                     </h1>
                  </div>
               </div>

               <p className="mt-3 text-[14px] leading-relaxed text-fg-muted">
                  Manage portfolio projects, display order, and engineering articles.
               </p>

               <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="mt-6 space-y-4">
                  <div>
                     <label
                        htmlFor="email"
                        className="mb-1.5 block text-[13px] font-medium text-fg">
                        Email address
                     </label>
                     <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@sohagsheik.com"
                        className="field h-10 text-[14px]"
                        aria-invalid={Boolean(errors.email)}
                        {...register("email")}
                     />
                     {errors.email && (
                        <p className="mt-1.5 text-[12.5px] text-destructive">
                           {errors.email.message}
                        </p>
                     )}
                  </div>

                  <div>
                     <label
                        htmlFor="password"
                        className="mb-1.5 block text-[13px] font-medium text-fg">
                        Password
                     </label>
                     <div className="relative">
                        <input
                           id="password"
                           type={showPassword ? "text" : "password"}
                           autoComplete="current-password"
                           placeholder="••••••••"
                           className="field h-10 pr-10 text-[14px]"
                           aria-invalid={Boolean(errors.password)}
                           {...register("password")}
                        />
                        <button
                           type="button"
                           onClick={() => setShowPassword((v) => !v)}
                           aria-label={showPassword ? "Hide password" : "Show password"}
                           className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-fg-subtle transition-colors hover:text-fg">
                           {showPassword ? (
                              <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                           ) : (
                              <Eye className="h-4 w-4" strokeWidth={1.75} />
                           )}
                        </button>
                     </div>
                     {errors.password && (
                        <p className="mt-1.5 text-[12.5px] text-destructive">
                           {errors.password.message}
                        </p>
                     )}
                  </div>

                  {error && (
                     <p
                        role="alert"
                        className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive">
                        {error}
                     </p>
                  )}

                  <button
                     type="submit"
                     disabled={isSubmitting}
                     className="btn-primary mt-2 h-10 w-full disabled:opacity-60">
                     {isSubmitting ? (
                        <>
                           <Loader2 className="h-4 w-4 animate-spin" />
                           Signing in…
                        </>
                     ) : (
                        "Continue to Studio"
                     )}
                  </button>
               </form>
            </div>
         </main>
      </div>
   );
}
