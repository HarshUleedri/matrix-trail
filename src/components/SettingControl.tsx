export default function SettingControl({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-1 rounded-xl bg-neutral-900 px-2 py-1">
      <span className="font-medium text-xs text-neutral-400">{label}</span>

      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}
