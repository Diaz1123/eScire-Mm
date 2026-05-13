export const EFFORT = {
  XS: { color: "#10b981", bg: "#d1fae5", text: "#065f46", points: 1 },
  S:  { color: "#3b82f6", bg: "#dbeafe", text: "#1e40af", points: 2 },
  M:  { color: "#f59e0b", bg: "#fef3c7", text: "#92400e", points: 3 },
  L:  { color: "#ef4444", bg: "#fee2e2", text: "#991b1b", points: 5 },
  XL: { color: "#8b5cf6", bg: "#ede9fe", text: "#5b21b6", points: 8 },
} as const;

export const STATUS = {
  pending:     { label: "Pendiente",  icon: "○", color: "#6b7280" },
  in_progress: { label: "En curso",   icon: "◉", color: "#3b82f6" },
  completed:   { label: "Completada", icon: "✓", color: "#10b981" },
  blocked:     { label: "Bloqueada",  icon: "✕", color: "#ef4444" },
} as const;

export const todayStr = () => new Date().toISOString().split("T")[0];

export const weekDates = () => {
  const d = new Date(), day = d.getDay() || 7;
  const mon = new Date(d); mon.setDate(d.getDate() - day + 1);
  return Array.from({length:7}, (_,i) => { 
    const dd = new Date(mon); 
    dd.setDate(mon.getDate() + i); 
    return dd.toISOString().split("T")[0]; 
  });
};
