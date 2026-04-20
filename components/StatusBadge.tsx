export function StatusBadge({ status, className = "" }: { status: string, className?: string }) {
  let badgeClasses = "px-3 py-1 text-[10px] uppercase tracking-widest font-bold rounded-full border shrink-0 ";

  if (status === "At Risk") {
    badgeClasses += "bg-amber-50 border-amber-200 text-amber-700";
  } else if (status === "Completed") {
    badgeClasses += "bg-gray-50 border-gray-200 text-gray-500";
  } else {
    badgeClasses += "bg-emerald-50 border-emerald-200 text-emerald-700";
  }

  return (
    <span className={`${badgeClasses} ${className}`}>
      {status}
    </span>
  );
}
