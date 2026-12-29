// Marks a product that is still in beta: ROCm Assistant and Radeon Deploy Helper.
export function BetaBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full border border-radeon-200 bg-radeon-50 px-1.5 align-middle text-[10px] font-medium leading-4 text-radeon-700 ${className}`}
    >
      Beta
    </span>
  );
}
