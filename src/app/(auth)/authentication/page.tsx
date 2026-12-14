import { Suspense } from "react";
import Login from "@/views/auth/Login";

export default function AuthenticationPage() {
   return (
      <Suspense>
         <Login />
      </Suspense>
   );
}
