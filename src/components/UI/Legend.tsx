export default function Legend() {
  const tiers = [
    { label: '1–10',  color: 'var(--accent)', height: 20 },
    { label: '11–20', color: '#9A7B4E',        height: 14 },
    { label: '21–30', color: '#6A7388',        height: 9  },
    { label: '31–40', color: '#4C556A',        height: 5  },
    { label: '41–50', color: '#373F52',        height: 3  },
  ]

  return (
    <div className="glass flex items-end gap-3 px-4 py-2.5">
      <span
        className="text-[10px] font-semibold tracking-widest uppercase self-center"
        style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}
      >
        Rank
      </span>
      {tiers.map(({ label, color, height }) => (
        <div key={label} className="flex flex-col items-center gap-1.5">
          <div
            style={{
              width: 14,
              height,
              background: color,
              borderRadius: 2,
              opacity: 0.95,
            }}
          />
          <span
            className="text-[10px]"
            style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-mono)' }}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
