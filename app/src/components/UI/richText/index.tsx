import { parseCaseText } from "@/lib/caseContent";
import { renderCopy } from "@/lib/i18n/copy";

/**
 * Plain editor text rendered as paragraphs and bullet lists: an empty line
 * starts a new paragraph, lines starting with "- " become bullets, and
 * [red] / **bold** markers work inside both.
 */
export default function RichText({
  text,
  className = "",
  paragraphClassName = "",
}: {
  text: string;
  className?: string;
  paragraphClassName?: string;
}) {
  return (
    <div className={`flex flex-col gap-6 ${className}`}>
      {parseCaseText(text).map((block, index) =>
        block.type === "list" ? (
          <ul key={index} className={`list-disc pl-5 flex flex-col gap-1 ${paragraphClassName}`}>
            {block.items.map((item, i) => (
              <li key={i}>{renderCopy(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className={paragraphClassName}>
            {renderCopy(block.text)}
          </p>
        ),
      )}
    </div>
  );
}
