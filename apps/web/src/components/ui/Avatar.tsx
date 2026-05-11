import Image from 'next/image';
import { cn } from '@/lib/utils';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: { wrapper: 'w-8 h-8 text-xs', img: 32 },
  md: { wrapper: 'w-10 h-10 text-sm', img: 40 },
  lg: { wrapper: 'w-14 h-14 text-base', img: 56 },
  xl: { wrapper: 'w-20 h-20 text-xl', img: 80 },
};

const colorRing = ['bg-mint-50 text-mint-800', 'bg-violet-50 text-violet-800', 'bg-coral-50 text-coral-800', 'bg-sky-50 text-sky-600', 'bg-bubblegum-50 text-bubblegum-600'];

function pickColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash << 5) - hash + seed.charCodeAt(i);
  return colorRing[Math.abs(hash) % colorRing.length];
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const { wrapper, img } = sizeMap[size];
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-bold shrink-0 overflow-hidden',
        !src && pickColor(name),
        wrapper,
        className
      )}
      aria-label={name}
    >
      {src ? (
        <Image src={src} alt={name} width={img} height={img} className="object-cover" />
      ) : (
        <span aria-hidden>{initials || '?'}</span>
      )}
    </div>
  );
}
