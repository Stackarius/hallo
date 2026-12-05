import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="landing-light min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent text-sm font-semibold text-white">H</span>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">{APP_NAME}</span>
        </Link>
        {children}
        <p className="mt-6 text-center text-xs leading-5 text-subtle">Secure account access. By continuing, you agree to use the service lawfully.</p>
      </div>
    </div>
  );
}
