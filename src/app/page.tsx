import { Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0B0B0C] text-[#F5F5F5]">
      <Sparkles className="h-10 w-10" />
      <h1 className="text-5xl font-bold">Apexgrowth</h1>
      <p className="text-[#9A9AA0]">Build. Engage. Grow.</p>
    </main>
  );
}