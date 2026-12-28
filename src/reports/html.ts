import { escape, tables, type Report } from "./model";

const style = `
* { box-sizing: border-box }
body { color: #17263e; max-width: 820px; margin: 0 auto; padding: 3em 4%; font: 11pt/1.6 system-ui, sans-serif; overflow-wrap: anywhere }
header { border-bottom: 2px solid #285dc8; padding-bottom: 10pt }
strong,h2 { color: #184da9 }
h1 { margin: 8pt 0; font-size: 20pt; letter-spacing: -.02em; line-height: 1.2 }
h2 { margin: 12pt 0 3pt; font-size: 12pt; break-after: avoid }
small { color: #465874; font-size: 9pt }
p { white-space: pre-wrap; margin: 0 }
figure { margin: 18pt 0; border: 1px solid #c8d4e4; padding: 10pt; border-radius: 8pt; break-inside: avoid }
img { display: block; width: 100% }
figcaption { text-align: center; font-size: 10pt }
article { margin-top: 22pt; overflow-x: auto }
table { width: 100%; min-width: 740px; border-collapse: collapse; margin-top: 12pt; table-layout: fixed }
thead { display: table-header-group }
tr { break-inside: avoid }
th, td { border: 1px solid #ccd8ea; padding: 3pt; text-align: right; vertical-align: top }
th { color: #164596; background: #ecf4ff; font-size: 9pt }
td { white-space: pre; font: 8pt/1.45 "Courier New", monospace; letter-spacing: -.1pt }
th:first-child { width: 35pt }
@page { size: A4; margin: 14mm }
@media print { body { margin: 0; padding: 0; font-size: 10pt; line-height: 1.45 } h2 { margin: 8pt 0 2pt } article { overflow: visible; margin-top: 14pt } table { min-width: 0 } td { font-size: 7pt; padding: 1.5pt } }
`;
function block(entries: string[][]) {
  return entries
    .filter(([, value]) => value)
    .map(
      ([title, value]) =>
        "<h2>" + escape(title) + "</h2><p>" + escape(value) + "</p>",
    )
    .join("");
}
export function reportHtml(r: Report, png: string) {
  const sheets = [];
  for (const { head, body } of tables(r)) {
    sheets.push(
      "<table><thead><tr>" +
        head
          .map((value) => "<th scope=col>" + escape(value) + "</th>")
          .join("") +
        "</tr></thead><tbody>" +
        body
          .map(
            (row) =>
              "<tr>" +
              row.map((value) => "<td>" + escape(value) + "</td>").join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table>",
    );
  }
  return (
    '<!doctype html><html lang="' +
    (r.lang ? "zh-CN" : "en") +
    '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; img-src data:; style-src &apos;unsafe-inline&apos;"><title>' +
    escape(r.title) +
    "</title><style>" +
    style +
    "</style></head><body>" +
    "<header><strong>" +
    escape(r.stamp) +
    "</strong><h1>" +
    escape(r.title) +
    "</h1><small>" +
    escape(r.metadata) +
    "</small><p>" +
    escape(r.selection) +
    "</p></header>" +
    block(r.initial) +
    "<figure>" +
    (png
      ? '<img alt="' + escape(r.caption) + '" src="' + escape(png) + '">'
      : "") +
    "<figcaption>" +
    escape(r.caption) +
    "</figcaption></figure>" +
    block(r.ending) +
    "<article><h2>" +
    escape(r.tableTitle) +
    "</h2><p>" +
    escape(r.tableNote) +
    "</p>" +
    sheets.join("") +
    "</article></body></html>"
  );
}
