import Markdown from "react-markdown";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

/** Rendu Markdown sécurisé (pas de HTML brut) pour le contenu CMS. */
export function MarkdownContent({ content, className }: MarkdownContentProps) {
  if (!content?.trim()) return null;

  return (
    <div className={className}>
      <Markdown
        components={{
          h2: ({ children }) => (
            <h2 className="mt-8 mb-4 text-2xl font-bold text-earth first:mt-0">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 mb-2 text-xl font-semibold text-forest">{children}</h3>
          ),
          p: ({ children }) => <p className="mb-4 leading-relaxed text-warm-gray">{children}</p>,
          ul: ({ children }) => <ul className="mb-4 list-disc space-y-2 pl-6 text-warm-gray">{children}</ul>,
          ol: ({ children }) => <ol className="mb-4 list-decimal space-y-2 pl-6 text-warm-gray">{children}</ol>,
          li: ({ children }) => <li>{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-earth">{children}</strong>,
          a: ({ href, children }) => (
            <a href={href} className="text-forest underline hover:text-forest-600" target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
