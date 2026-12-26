export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

export function formatUzs(amount: number): string {
  return `${Math.round(amount / 1000)
    .toLocaleString('en-US')
    .replaceAll(',', ' ')} ming so‘m`;
}

export function formatFullUzs(amount: number): string {
  return `${amount.toLocaleString('en-US').replaceAll(',', ' ')} so‘m`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
