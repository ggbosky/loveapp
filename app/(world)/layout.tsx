import { BottomNav } from "@/components/world/BottomNav";

export const dynamic = "force-dynamic";

export default function WorldLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto min-h-dvh w-full max-w-md px-5 pt-[env(safe-area-inset-top)] pb-[calc(7rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
      <BottomNav />
    </>
  );
}
