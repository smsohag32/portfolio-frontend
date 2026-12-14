"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/components/header/Logo";
import { loginUser } from "@/redux-store/slice/authSlice";
import type { AppDispatch } from "@/redux-store";

const schema = z.object({
   email: z.string().email({ message: "Enter a valid email address." }),
   password: z.string().min(8, { message: "Password must be at least 8 characters." }),
});

type LoginFormData = z.infer<typeof schema>;

/** Only allow same-site relative paths, so `next` can't become an open redirect. */
const safeNext = (value: string | null) =>
   value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard/sohag";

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
      <div className="grid min-h-screen place-items-center bg-canvas px-5">
         <div className="w-full max-w-sm">
            <Logo />
            <h1 className="mt-10 text-[1.75rem] font-semibold tracking-[-0.03em] text-fg">Sign in</h1>
            <p className="mt-1.5 text-[15px] text-fg-muted">Admin access to projects and the blog.</p>

            <form
               onSubmit={handleSubmit(onSubmit)}
               noValidate
               className="mt-8 space-y-5">
               <div>
                  <label
                     htmlFor="email"
                     className="mb-2 block text-[13.5px] font-medium text-fg">
                     Email
                  </label>
                  <input
                     id="email"
                     type="email"
                     autoComplete="email"
                     className="field"
                     aria-invalid={Boolean(errors.email)}
                     {...register("email")}
                  />
                  {errors.email && <p className="mt-1.5 text-[13px] text-destructive">{errors.email.message}</p>}
               </div>

               <div>
                  <label
                     htmlFor="password"
                     className="mb-2 block text-[13.5px] font-medium text-fg">
                     Password
                  </label>
                  <div className="relative">
                     <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        className="field pr-16"
                        aria-invalid={Boolean(errors.password)}
                        {...register("password")}
                     />
                     <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="meta absolute right-3 top-1/2 -translate-y-1/2 hover:text-fg">
                        {showPassword ? "Hide" : "Show"}
                     </button>
                  </div>
                  {errors.password && (
                     <p className="mt-1.5 text-[13px] text-destructive">{errors.password.message}</p>
                  )}
               </div>

               {error && (
                  <p
                     role="alert"
                     className="rounded-lg border border-hairline-strong bg-surface px-3 py-2.5 text-[13.5px] text-fg">
                     {error}
                  </p>
               )}

               <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary h-11 w-full disabled:opacity-60">
                  {isSubmitting ? "Signing in…" : "Sign in"}
               </button>
            </form>
         </div>
      </div>
   );
}
