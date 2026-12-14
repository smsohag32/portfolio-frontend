import { Suspense } from "react";
import Login from "@/views/auth/Login";

export default function SohagLoginPage() {
   return (
      <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
         <Login />
      </Suspense>
   );
}
