import Image from 'next/image';
import { LOGO } from '@/content/site';

type Props = { variant: 'white' | 'color'; height: number; className?: string; preload?: boolean; decorative?: boolean };

export default function Logo({ variant, height, className, preload, decorative }: Props) {
  return (
    <Image
      className={className}
      src={variant === 'white' ? LOGO.white : LOGO.color}
      alt={decorative ? '' : 'IGG Technology'}
      width={Math.round(height * LOGO.ratio)}
      height={height}
      preload={preload}
    />
  );
}
