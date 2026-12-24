export default function Logo({ size = 'md', theme = 'light' }: { size?: 'sm' | 'md' | 'lg', theme?: 'light' | 'dark' }) {
  const dims = { sm: 48, md: 72, lg: 100 };
  const d = dims[size];
  const fontSize = size === 'lg' ? '2.2rem' : size === 'md' ? '1.5rem' : '1rem';
  const subSize = size === 'lg' ? '0.85rem' : size === 'md' ? '0.65rem' : '0.5rem';

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Emblem Image */}
      <img 
        src="/images/Screenshot%202026-07-14%20165243.ico" 
        alt="Devi Pickles Logo" 
        width={d} 
        height={d} 
        className="flex-shrink-0 object-cover rounded-full" 
      />

      {/* Wordmark */}
      <div className="leading-none">
        <div
          className="font-display font-bold tracking-tight"
          style={{
            fontSize,
            color: theme === 'light' ? 'var(--warm-white)' : 'var(--dark)',
            lineHeight: 1,
          }}
        >
          Devi<span style={{ color: 'var(--gold)' }}>.</span>
        </div>
        <div
          className="font-display tracking-[0.3em] uppercase"
          style={{
            fontSize: subSize,
            color: 'var(--gold)',
            letterSpacing: '0.25em',
            marginTop: '2px',
          }}
        >
          Pickles
        </div>
      </div>
    </div>
  );
}
