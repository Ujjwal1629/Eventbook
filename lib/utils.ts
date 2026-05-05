export const categoryColors: Record<string, { bg: string; emoji: string }> = {
  Music:     { bg: 'linear-gradient(135deg,#7c3aed,#a855f7)', emoji: '🎵' },
  Tech:      { bg: 'linear-gradient(135deg,#0ea5e9,#6366f1)', emoji: '💻' },
  Sports:    { bg: 'linear-gradient(135deg,#10b981,#14b8a6)', emoji: '🏆' },
  Arts:      { bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', emoji: '🎭' },
  Food:      { bg: 'linear-gradient(135deg,#f97316,#f59e0b)', emoji: '🍽' },
  Education: { bg: 'linear-gradient(135deg,#3b82f6,#6366f1)', emoji: '🎓' },
  Other:     { bg: 'linear-gradient(135deg,#6b7280,#374151)', emoji: '🌟' },
};

export function getCategory(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('music') || t.includes('concert') || t.includes('festival') || t.includes('jazz') || t.includes('band')) return 'Music';
  if (t.includes('tech') || t.includes('hack') || t.includes('code') || t.includes('ai') || t.includes('startup') || t.includes('digital')) return 'Tech';
  if (t.includes('sport') || t.includes('cricket') || t.includes('football') || t.includes('marathon') || t.includes('game') || t.includes('championship')) return 'Sports';
  if (t.includes('art') || t.includes('paint') || t.includes('theater') || t.includes('dance') || t.includes('film') || t.includes('photo') || t.includes('comedy')) return 'Arts';
  if (t.includes('food') || t.includes('culinary') || t.includes('chef') || t.includes('wine') || t.includes('cook')) return 'Food';
  if (t.includes('education') || t.includes('seminar') || t.includes('workshop') || t.includes('career') || t.includes('summit') || t.includes('conference') || t.includes('expo')) return 'Education';
  return 'Other';
}

export function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateLong(d: string) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

export function formatTime(d: string) {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
