import { Fragment } from 'react';
import StaticImage from '../StaticImage';
import Link from 'next/link';
import ReplyComparison from './ReplyComparison';
import AutomationRoiCalculator from './AutomationRoiCalculator';

export type ContentBlock =
  | { type: 'paragraph' | 'quote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph-link'; before: string; label: string; href: string; after: string }
  | { type: 'comparison' }
  | { type: 'roi-calculator' }
  | { type: 'image'; src: string; alt: string; width: number; height: number; caption?: string };

// Accept only the emphasis used by the editorial copy; React escapes all text.
function Emphasis({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={index}>{part.slice(2, -2)}</strong>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        )
      )}
    </>
  );
}

export default function ArticleContent({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.type === 'paragraph-link') {
          const internal = /^\/(?:blog\/[a-z0-9-]+|atendimento-agendamentos-whatsapp)$/.test(block.href);
          const external = /^https:\/\/faq\.whatsapp\.com\//.test(block.href) ||
            ['https://business.whatsapp.com/policy?lang=pt_BR', 'https://ms.loja.sebrae.com.br/cliente-oculto-76758'].includes(block.href);
          return (
            <p key={index} className="article-paragraph mb-5">
              <Emphasis text={block.before} />
              {internal ? <Link href={block.href} className="text-blue-700 underline underline-offset-4">{block.label}</Link> : external ? <a href={block.href} className="text-blue-700 underline underline-offset-4">{block.label}</a> : block.label}
              <Emphasis text={block.after} />
            </p>
          );
        }
        if (block.type === 'roi-calculator') return <AutomationRoiCalculator key={index} />;
        if (block.type === 'comparison') return <ReplyComparison key={index} />;
        if (block.type === 'image') {
          return (
            <figure key={index} className="my-8">
              <StaticImage src={block.src} alt={block.alt} width={block.width} height={block.height} sizes="(max-width: 896px) 100vw, 848px" className="w-full h-auto rounded-2xl" loading="lazy" />
              {block.caption && <figcaption className="mt-3 text-sm text-gray-600">{block.caption}</figcaption>}
            </figure>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={index} className="list-disc pl-6 my-6 space-y-3">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}><Emphasis text={item} /></li>
              ))}
            </ul>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote key={index} className="border-l-4 border-blue-600 pl-5 my-6 text-gray-700">
              <p><Emphasis text={block.text} /></p>
            </blockquote>
          );
        }

        return <p key={index} className="article-paragraph mb-5"><Emphasis text={block.text} /></p>;
      })}
    </>
  );
}
