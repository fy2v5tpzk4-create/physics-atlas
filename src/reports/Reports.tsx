import { useRef, useState } from "react";
import { FileText, Download, Printer, X } from "lucide-react";
import { reportData, type ReportInput, type StudentFields } from "./model";
import { reportPlot } from "./plot";
import { reportHtml } from "./html";
import { reportDocx } from "./docx";
import "./reports.css";

import { download } from "../core/download";
export function Reports(
  input: ReportInput & { onEdit?: (fields: StudentFields) => void },
) {
  const { file, rows, lang, onEdit } = input;
  const t = (en: string, zh: string) => (lang ? zh : en);
  const [open, setOpen] = useState(!!input.worksheet);
  const [local, setLocal] = useState<StudentFields>({
    method: "",
    evaluation: "",
  });
  const fields = (onEdit && file.report) || local;
  const edit = onEdit ?? setLocal;
  const [preview, setPreview] = useState("");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  function create(format: "docx" | "html" | "print") {
    setError("");
    if (
      rows.length * input.metrics.length > 100000 &&
      !window.confirm(
        t(
          "The full tables may occupy hundreds of pages. Include all selected records?",
          "完整表格可能占数百页。要包含当前选中的全部记录吗？",
        ),
      )
    )
      return;
    try {
      const report = reportData(input, fields);
      const png = reportPlot(report);
      const name = "Physics-Atlas-" + input.displayId + "-" + file.date;
      if (format === "docx") {
        download(reportDocx(report, png), name + ".docx");
      } else {
        const html = reportHtml(report, png);
        if (format === "html") {
          download(
            new Blob([html], { type: "text/html;charset=utf-8" }),
            name + ".html",
          );
        } else {
          setReady(false);
          setPreview(html);
          dialog.current?.showModal();
        }
      }
    } catch {
      setError(
        t(
          "Report generation failed. Check both axes and the selected records, or export CSV to keep the data.",
          "报告生成失败。请检查两轴和所选记录，可先导出 CSV 保留数据。",
        ),
      );
    }
  }
  function print() {
    try {
      const doc = frame.current?.contentWindow;
      if (!doc) throw Error();
      doc.focus();
      doc.print();
    } catch {
      dialog.current?.close();
      setError(
        t(
          "Printing is unavailable in this view. Download HTML and print the opened file.",
          "当前视图无法打印。请下载 HTML 文件，打开后打印。",
        ),
      );
    }
  }
  const heading = t("Lab report", "实验报告");
  return (
    <details
      className="lab-reports"
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>
        <FileText aria-hidden="true" /> {heading} · HTML / PDF / DOCX
      </summary>
      {open && (
        <div className="report-form">
          <p>
            {rows.length
              ? t(
                  "Includes the current graph, all selected records (" +
                    rows.length +
                    ") and any prediction or conclusion you wrote. Choose PDF in the system print dialog.",
                  "按当前图表选项导出对应的全部 " +
                    rows.length +
                    " 条记录，附上已填写的预测和结论。PDF 请在系统打印窗口中保存。",
                )
              : t(
                  "Record a reading first or select automatic samples.",
                  "请先记录读数，或切换至自动采样。",
                )}
          </p>
          <div className="report-fields">
            <label>
              {t("My procedure (optional)", "我的操作步骤（选填）")}
              <textarea
                value={fields.method}
                maxLength={1600}
                onChange={(e) => edit({ ...fields, method: e.target.value })}
              />
            </label>
            <label>
              {t(
                "Evaluation and improvements (optional)",
                "评价与改进（选填）",
              )}
              <textarea
                value={fields.evaluation}
                maxLength={1600}
                onChange={(e) =>
                  edit({ ...fields, evaluation: e.target.value })
                }
              />
            </label>
          </div>
          {!onEdit && (
            <small>
              {t(
                "These two fields are for this report only. Export before leaving the workbench.",
                "这两项附记仅用于本次报告，请在离开工作台前导出。",
              )}
            </small>
          )}
          <div className="report-actions">
            <button
              disabled={!rows.length}
              onClick={() => create("print")}
              className="primary"
            >
              <Printer aria-hidden="true" />
              {t("Preview & print / PDF", "预览与打印 / PDF")}
            </button>
            <button disabled={!rows.length} onClick={() => create("html")}>
              <Download aria-hidden="true" />
              HTML
            </button>
            <button disabled={!rows.length} onClick={() => create("docx")}>
              <Download aria-hidden="true" />
              DOCX
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
      <dialog ref={dialog} onClose={() => setPreview("")} aria-label={heading}>
        <div className="report-actions">
          <strong>{heading}</strong>
          <button disabled={!ready} className="primary" onClick={print}>
            <Printer aria-hidden="true" />
            {t("Print / Save as PDF", "打印 / 存储为 PDF")}
          </button>
          <button
            aria-label={t("Close report", "关闭报告")}
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        {preview && (
          <iframe
            title={heading}
            ref={frame}
            onLoad={() => setReady(true)}
            srcDoc={preview}
          />
        )}
      </dialog>
    </details>
  );
}
