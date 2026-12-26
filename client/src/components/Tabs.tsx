/** A row of views of the same page. */
export default function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { value: T; label: string }[]; value: T; onChange: (value: T) => void; label: string }) {
  return (
    <div className="no-scrollbar flex overflow-x-auto border-b border-line" role="group" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          className="-mb-px min-h-11 whitespace-nowrap border-b-2 border-transparent px-4 font-medium text-muted transition-colors first:pl-1 hover:text-ink aria-pressed:border-brand aria-pressed:text-ink"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
