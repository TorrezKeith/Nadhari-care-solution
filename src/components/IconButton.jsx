export default function IconButton({
  onClick,
  children,
  badge,
  ...rest
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex shrink-0 items-center gap-1.5 rounded-md border border-[#C9D8DE] bg-white px-3 py-[9px] transition-colors hover:bg-[#E4EEF2]"
      {...rest}
    >
      {children}

      {badge > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#3AAA35] px-1 text-[11px] font-bold text-white">
          {badge}
        </span>
      )}
    </button>
  );
}