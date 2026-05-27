export const evryTheme = {
  app:
    'evry-app h-dvh min-h-screen w-screen overflow-hidden bg-[rgb(var(--evry-bg))] text-[rgb(var(--evry-text))] transition-colors duration-300',
  ambient: 'evry-ambient fixed inset-0 -z-10',
  panel: 'evry-panel border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200',
  panelStrong:
    'evry-panel border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200',
  card:
    'evry-card border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-card))] shadow-[var(--evry-card-shadow)] backdrop-blur-xl transition-all duration-200',
  input:
    'border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] text-[rgb(var(--evry-text))] shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] outline-none placeholder:text-[rgb(var(--evry-muted))]',
  muted: 'text-[rgb(var(--evry-muted))]',
  navItem:
    'group flex w-full items-center gap-3 rounded-[20px] border px-3 py-2.5 text-left transition duration-300 hover:-translate-y-0.5',
  activeNav:
    'border-cyan-300/45 bg-cyan-400/12 text-white shadow-[0_0_34px_rgb(34_211_238/0.30),inset_0_0_24px_rgba(34,211,238,0.08)]',
  inactiveNav:
    'border-transparent bg-[rgb(var(--evry-surface))] text-[rgb(var(--evry-muted))] hover:border-[rgb(var(--evry-border))] hover:bg-[rgb(var(--evry-surface-strong))] hover:text-[rgb(var(--evry-text))]',
  neonButton:
    'rounded-full border border-cyan-300/35 bg-gradient-to-r from-cyan-400/30 via-blue-500/35 to-fuchsia-500/35 text-white shadow-[0_0_38px_rgb(56_189_248/0.34),inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_56px_rgb(217_70_239/0.40)]',
  pill:
    'rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] text-[rgb(var(--evry-muted))] transition-all duration-200 hover:border-cyan-300/40 hover:bg-[rgb(var(--evry-surface-strong))] hover:text-[rgb(var(--evry-text))]',
};
