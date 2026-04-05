export function healthColor(score) {
  if (score == null) return '#6b7280';
  if (score > 70) return '#22c55e';
  if (score > 40) return '#eab308';
  return '#ef4444';
}

export function healthLabel(score) {
  if (score == null) return 'Unknown';
  if (score > 70) return 'Healthy';
  if (score > 40) return 'Stressed';
  return 'Critical';
}

export function healthTailwind(score) {
  if (score == null) return 'bg-zinc-500';
  if (score > 70) return 'bg-green-500';
  if (score > 40) return 'bg-yellow-500';
  return 'bg-red-500';
}
