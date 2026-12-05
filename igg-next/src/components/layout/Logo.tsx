import Image from 'next/image';
import { LOGO } from '@/content/site';

type Props = { variant: 'on-dark' | 'color'; height: number; className?: string; preload?: boolean; decorative?: boolean };

export default function Logo({ variant, height, className, preload, decorative }: Props) {
  return (
    <Image
      className={className}
      src={variant === 'on-dark' ? LOGO.onDark : LOGO.color}
      alt={decorative ? '' : 'IGG Technology'}
      width={Math.round(height * LOGO.ratio)}
      height={height}
      preload={preload}
    />
  );
}
