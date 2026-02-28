
import React from 'react';
import MaxWidthRappers from '@/components/MaxWidthRapper';
import { NumberTicker } from '@/registry/magicui/number-ticker';

const stats = [
  { label: 'Trees Planted', value: 1.2, suffix: 'M+' },
  { label: 'Hectares Restored', value: 45, suffix: 'k' },
  { label: 'Species Protected', value: 850, suffix: '' },
  { label: 'Active Members', value: 120, suffix: 'k' },
];

const Stats: React.FC = () => {
  return (
    <section className="py-12 bg-card border-b border-border">
      <MaxWidthRappers>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col gap-1">
              <span className="text-3xl md:text-4xl font-black text-primary flex justify-center items-center">
                <NumberTicker value={stat.value} decimalPlaces={stat.value % 1 !== 0 ? 1 : 0} />
                {stat.suffix}
              </span>
              <span className="text-[10px] md:text-sm font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>
      </MaxWidthRappers>
    </section>
  );
};

export default Stats;
