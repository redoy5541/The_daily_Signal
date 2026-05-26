export const evryTheme = {
  app:
    'evry-app h-dvh min-h-screen w-screen overflow-hidden bg-[#050816] text-white transition-colors duration-500',
  ambient: 'evry-ambient fixed inset-0 -z-10',
  shell:
    'mx-auto h-[calc(100dvh-64px)] min-h-0 w-full overflow-hidden',
  desktopShell:
    'h-[calc(100dvh-72px)] min-h-0 w-screen overflow-hidden p-6',
  mobileShell:
    'h-[calc(100dvh-72px)] min-h-0 w-screen overflow-hidden px-4 pb-0 pt-4',
  dashboard:
    'relative grid h-full min-h-0 w-full grid-cols-[250px_minmax(0,1fr)] gap-6 overflow-hidden xl:grid-cols-[250px_minmax(600px,900px)_340px] 2xl:grid-cols-[250px_minmax(760px,900px)_340px] 2xl:justify-center',
  panel: 'evry-panel border border-white/[0.08] bg-[rgba(10,15,35,0.7)] shadow-[0_24px_80px_rgba(0,0,0,0.32),0_0_42px_rgba(59,130,246,0.08)] backdrop-blur-xl',
  panelStrong:
    'evry-panel border border-cyan-300/18 bg-[rgba(9,15,32,0.78)] shadow-[0_0_55px_rgba(34,211,238,0.12),0_0_85px_rgba(168,85,247,0.1)] backdrop-blur-xl',
  card:
    'evry-card border border-white/[0.08] bg-[rgba(10,15,35,0.72)] shadow-[0_30px_100px_rgba(0,0,0,0.34),0_0_40px_rgba(14,165,233,0.08)] backdrop-blur-xl',
  input:
    'border border-white/[0.08] bg-[#081022]/80 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] outline-none placeholder:text-slate-500',
  muted: 'text-slate-400',
  navItem:
    'group flex w-full items-center gap-3 rounded-[20px] border px-3 py-2.5 text-left transition duration-300 hover:-translate-y-0.5',
  activeNav:
    'border-cyan-300/35 bg-cyan-400/10 text-white shadow-[0_0_28px_rgb(34_211_238/0.22)]',
  inactiveNav:
    'border-transparent bg-white/[0.03] text-slate-400 hover:border-white/[0.08] hover:bg-white/[0.06] hover:text-white',
  neonButton:
    'rounded-full border border-cyan-300/30 bg-gradient-to-r from-cyan-400/25 via-blue-500/30 to-fuchsia-500/30 text-white shadow-[0_0_32px_rgb(56_189_248/0.28)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_42px_rgb(217_70_239/0.32)]',
  pill:
    'rounded-full border border-white/[0.08] bg-white/[0.04] text-slate-400 transition duration-300 hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white',
};
