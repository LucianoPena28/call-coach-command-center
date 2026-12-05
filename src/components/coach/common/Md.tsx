/** Minimal safe markdown (bold, italics, bullet lists) — React escapes all text. */
function inline(s: string, key: string) {
  const parts = s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") ? (
      <strong key={`${key}-${i}`}>{p.slice(2, -2)}</strong>
    ) : p.startsWith("*") && p.length > 2 ? (
      <em key={`${key}-${i}`}>{p.slice(1, -1)}</em>
    ) : (
      p
    ),
  );
}

export function Md({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (list.length)
      out.push(
        <ul key={`ul${k}`} className="my-1.5 list-disc space-y-1 pl-5 marker:text-primary">
          {list.map((l, i) => (
            <li key={i}>{inline(l, `li${k}${i}`)}</li>
          ))}
        </ul>,
      );
    list = [];
  };
  lines.forEach((l, i) => {
    if (/^\s*[-*]\s+/.test(l)) list.push(l.replace(/^\s*[-*]\s+/, ""));
    else {
      flush(i);
      if (l.trim())
        out.push(
          <p key={i} className="my-1">
            {inline(l, `p${i}`)}
          </p>,
        );
    }
  });
  flush(lines.length);
  return <div className="text-sm leading-relaxed">{out}</div>;
}
