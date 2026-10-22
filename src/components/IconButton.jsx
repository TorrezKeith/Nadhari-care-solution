export default function IconButton({ onClick, children, badge, ...rest }) {
  return (
    <button
      onClick={onClick}
      className="relative flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-[9px] text-brand-800 hover:border-brand-500 hover:bg-brand-50"
      {...rest}
    >
      {children}
      {badge > 0 && (
        <span
          key={badge}
          className="animate-badge-pop absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-leaf-500 px-1 text-[11px] font-bold text-brand-900"
        >
          {badge}
        </span>
      )}
    </button>
  );
}