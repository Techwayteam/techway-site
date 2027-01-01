import Head from 'next/head';
import type { ImgHTMLAttributes } from 'react';
import catalog from '../data/responsiveImages.json';

type Variant = { width: number; file: string };
const variants: Record<string, Variant[]> = catalog;
const url = (variant: Variant) => '/media/optimized/' + variant.file;

// SVG <image> has no srcset: pick a density-safe derivative for its actual 40px slot.
export function staticImageAt(source: string, width: number): string {
  const choices = variants[source];
  return choices ? url(choices.find(choice => choice.width >= width) || choices[choices.length - 1]) : source;
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt' | 'sizes'> & {
  src: string; alt: string; sizes: string; priority?: boolean; fill?: boolean;
};

/** Static export: asset selection works in the initial HTML, including without JS. */
export default function StaticImage({src, alt, sizes, priority, fill, loading, style, ...rest}: Props) {
  const options = variants[src];
  const srcSet = options?.map(v => url(v) + ' ' + v.width + 'w').join(', ');
  const fallback = options ? url(options[Math.min(1, options.length - 1)]) : src;
  return <>
    {priority && <Head><link key={'preload-' + src} rel="preload" as="image"
      imageSrcSet={srcSet} imageSizes={srcSet ? sizes : undefined} href={srcSet ? undefined : fallback} /></Head>}
    <img {...rest} alt={alt} decoding="async" loading={priority ? 'eager' : (loading || 'lazy')}
      style={fill ? {position:'absolute', inset:0, width:'100%', height:'100%', ...style} : style}
      sizes={srcSet ? sizes : undefined} srcSet={srcSet} src={fallback} />
  </>;
}
