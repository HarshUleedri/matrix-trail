function SettingControl({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-neutral-900 px-4 py-3">
      <span className="font-medium text-neutral-400">{label}</span>

      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}
