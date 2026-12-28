import { escape, tables, type Report } from "./model";
import { pack } from "./zip";

const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const office =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const drawing = "http://schemas.openxmlformats.org/drawingml/2006";
const types =
  xml +
  `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Default Extension="png" ContentType="image/png"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;
function relationship(type: string, target: string) {
  return (
    xml +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${office}/${type}" Target="${target}"/></Relationships>`
  );
}
function paragraph(value: string, size = 21, accent = false) {
  const text = escape(value).replaceAll(
    "\n",
    '</w:t><w:br/><w:t xml:space="preserve">',
  );
  return `<w:p><w:pPr>${accent ? "<w:keepNext/>" : ""}<w:spacing w:before="${accent ? 120 : 0}" w:after="60"/></w:pPr><w:r><w:rPr>${accent ? "<w:b/>" : ""}<w:color w:val="${accent ? "1F52AB" : "15263E"}"/><w:sz w:val="${size}"/></w:rPr><w:t xml:space="preserve">${text}</w:t></w:r></w:p>`;
}
const sections = (entries: string[][]) =>
  entries
    .filter(([, v]) => v)
    .map(([heading, v]) => paragraph(heading, 24, true) + paragraph(v))
    .join("");
function figure(caption: string) {
  // 6.25 in wide, preserving the 1800 × 760 report canvas ratio.
  const extent = 'cx="5715000" cy="2413000"';
  return `<w:p><w:pPr><w:keepNext/></w:pPr><w:r><w:drawing>
 <wp:inline xmlns:wp="${drawing}/wordprocessingDrawing">
 <wp:extent ${extent}/><wp:docPr id="1" name="Plot" descr="${escape(caption)}"/>
 <a:graphic xmlns:a="${drawing}/main"><a:graphicData uri="${drawing}/picture">
 <pic:pic xmlns:pic="${drawing}/picture"><pic:nvPicPr><pic:cNvPr id="0" name="chart.png"/><pic:cNvPicPr/></pic:nvPicPr>
 <pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
 <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${extent}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
 </pic:pic></a:graphicData></a:graphic></wp:inline>
 </w:drawing></w:r></w:p>`;
}
const borders = ["top", "left", "bottom", "right", "insideH", "insideV"]
  .map((side) => "<w:" + side + ' w:val="single" w:sz="4" w:color="CAD6E6"/>')
  .join("");
function dataTable(head: string[], body: string[][]) {
  const widths = head.map((_, i) =>
    i ? Math.floor(9000 / (head.length - 1)) : 800,
  );
  function row(cells: string[], header: boolean) {
    const columns = cells.map((v, i) => {
      const content = header
        ? paragraph(v, 17, true)
        : '<w:p><w:pPr><w:spacing w:after="0" w:line="205" w:lineRule="exact"/><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/><w:sz w:val="14"/></w:rPr><w:t>' +
          escape(v).replaceAll("\n", "</w:t><w:br/><w:t>") +
          "</w:t></w:r></w:p>";
      return `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/>${header ? '<w:shd w:fill="EAF2FF"/>' : ""}</w:tcPr>${content}</w:tc>`;
    });
    return (
      "<w:tr><w:trPr><w:cantSplit/>" +
      (header ? "<w:tblHeader/>" : "") +
      "</w:trPr>" +
      columns.join("") +
      "</w:tr>"
    );
  }
  return `<w:tbl><w:tblPr><w:tblW w:w="9800" w:type="dxa"/><w:tblBorders>${borders}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="46" w:type="dxa"/><w:right w:w="46" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map((w) => '<w:gridCol w:w="' + w + '"/>').join("")}</w:tblGrid>${row(head, true)}${body.map((c) => row(c, false)).join("")}</w:tbl><w:p/>`;
}
export function reportDocx(r: Report, png: string) {
  const body = [
    paragraph(r.stamp, 21, true),
    paragraph(r.title, 36),
    paragraph(r.metadata, 18),
    paragraph(r.selection),
    sections(r.initial),
    png ? figure(r.caption) : "",
    paragraph(r.caption, 18),
    sections(r.ending),
    paragraph(r.tableTitle, 25, true),
    paragraph(r.tableNote),
  ];
  for (const { head, body: cells } of tables(r))
    body.push(dataTable(head, cells));
  const doc =
    xml +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${office}"><w:body>${body.join("")}
 <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="960" w:right="1000" w:bottom="960" w:left="1000" w:header="480" w:footer="480" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const files: Record<string, string | Uint8Array<ArrayBuffer>> = {
    "[Content_Types].xml": types,
    "_rels/.rels": relationship("officeDocument", "word/document.xml"),
    "word/document.xml": doc,
  };
  if (png) {
    files["word/_rels/document.xml.rels"] = relationship(
      "image",
      "media/chart.png",
    );
    files["word/media/chart.png"] = Uint8Array.from(
      atob(png.slice(png.indexOf(",") + 1)),
      (char) => char.charCodeAt(0),
    );
  }
  return pack(files);
}
