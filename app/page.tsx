import { getSession } from "@/lib/get-session";

export default async function Home() {
  const session = await getSession();

  return (
    <main className="font-mulish flex min-h-screen flex-col justify-center bg-ww-bg px-6 sm:px-12 lg:px-[100px]">
      <h1 className="text-[44px] font-extrabold leading-[1.05] tracking-[-0.03em] text-white">
        Olá, {session?.user.name ?? "visitante"}
      </h1>
    </main>
  );
}
