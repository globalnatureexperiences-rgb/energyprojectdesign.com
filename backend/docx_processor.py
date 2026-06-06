"""DOCX processing: detect placeholders, replace text, insert stamp image."""
import io
import re
from typing import Dict, List, Optional, Tuple
from docx import Document
from docx.shared import Cm, Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

# Match {{variable_name}} or {variable_name}
PLACEHOLDER_RE = re.compile(r"\{\{\s*([a-zA-Z0-9_\-\.\s]+?)\s*\}\}|<\s*([a-zA-Z0-9_]+?)\s*>")


def _match_key(m) -> str:
    return (m.group(1) or m.group(2)).strip()


def extract_placeholders(docx_bytes: bytes) -> List[str]:
    """Detect all unique {{placeholder}} and <placeholder> tokens in the DOCX text."""
    doc = Document(io.BytesIO(docx_bytes))
    found = set()

    def scan_text(text: str):
        for m in PLACEHOLDER_RE.finditer(text):
            found.add(_match_key(m))

    for p in doc.paragraphs:
        scan_text(p.text)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    scan_text(p.text)
    for section in doc.sections:
        for hdr in (section.header, section.footer):
            for p in hdr.paragraphs:
                scan_text(p.text)
    return sorted(found)


def _replace_in_paragraph(paragraph, values: Dict[str, str]):
    """Replace placeholders in a paragraph while preserving formatting where possible.

    Because python-docx splits runs unpredictably, we join run text, do the replacement,
    then put the full result into the first run and clear the others.
    """
    full_text = "".join(run.text for run in paragraph.runs)
    if not PLACEHOLDER_RE.search(full_text):
        return

    def repl(match):
        key = _match_key(match)
        return str(values.get(key, match.group(0)))

    new_text = PLACEHOLDER_RE.sub(repl, full_text)
    if new_text == full_text:
        return

    if paragraph.runs:
        paragraph.runs[0].text = new_text
        for run in paragraph.runs[1:]:
            run.text = ""
    else:
        paragraph.add_run(new_text)


def replace_placeholders(docx_bytes: bytes, values: Dict[str, str]) -> bytes:
    doc = Document(io.BytesIO(docx_bytes))

    for p in doc.paragraphs:
        _replace_in_paragraph(p, values)

    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    _replace_in_paragraph(p, values)

    for section in doc.sections:
        for hdr in (section.header, section.footer):
            for p in hdr.paragraphs:
                _replace_in_paragraph(p, values)

    out = io.BytesIO()
    doc.save(out)
    return out.getvalue()


def insert_stamp(
    docx_bytes: bytes,
    stamp_bytes: bytes,
    position: str = "bottom-right",
    size_cm: float = 4.0,
) -> bytes:
    """Append the stamp image at end of doc with the chosen alignment."""
    doc = Document(io.BytesIO(docx_bytes))

    align_map = {
        "top-left": WD_ALIGN_PARAGRAPH.LEFT,
        "top-right": WD_ALIGN_PARAGRAPH.RIGHT,
        "bottom-left": WD_ALIGN_PARAGRAPH.LEFT,
        "bottom-right": WD_ALIGN_PARAGRAPH.RIGHT,
        "center": WD_ALIGN_PARAGRAPH.CENTER,
    }
    align = align_map.get(position, WD_ALIGN_PARAGRAPH.RIGHT)

    # For "top-*" we insert near beginning; for "bottom-*" we append at end.
    if position.startswith("top"):
        new_p = doc.paragraphs[0].insert_paragraph_before("") if doc.paragraphs else doc.add_paragraph()
        target_p = new_p
    else:
        target_p = doc.add_paragraph()

    target_p.alignment = align
    run = target_p.add_run()
    run.add_picture(io.BytesIO(stamp_bytes), width=Cm(size_cm))

    out = io.BytesIO()
    doc.save(out)
    return out.getvalue()


def append_verification_qr(
    docx_bytes: bytes,
    qr_png_bytes: bytes,
    verify_url: str,
    cert_hash: str,
    size_cm: float = 3.0,
) -> bytes:
    """V4.10: append a verification QR block at the end of the document, with the
    public verification URL displayed underneath. Anyone scanning the QR is
    redirected to `/verify/{hash}` where they can confirm document authenticity.
    Fail-soft: if anything goes wrong, the original bytes are returned unchanged.
    """
    if not qr_png_bytes:
        return docx_bytes
    try:
        doc = Document(io.BytesIO(docx_bytes))
        # Spacer paragraph
        doc.add_paragraph("")
        # Container paragraph for QR — centered, smaller, with caption beneath
        title_p = doc.add_paragraph()
        title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        title_run = title_p.add_run("VERIFICARE PUBLICĂ AUTENTICITATE")
        title_run.bold = True
        title_run.font.size = Pt(8)

        qr_p = doc.add_paragraph()
        qr_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        qr_p.add_run().add_picture(io.BytesIO(qr_png_bytes), width=Cm(size_cm))

        url_p = doc.add_paragraph()
        url_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        url_run = url_p.add_run(verify_url)
        url_run.font.size = Pt(7)

        hash_p = doc.add_paragraph()
        hash_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        hash_run = hash_p.add_run(f"SHA-256: {cert_hash}")
        hash_run.font.size = Pt(6)
        hash_run.font.name = "Courier New"

        out = io.BytesIO()
        doc.save(out)
        return out.getvalue()
    except Exception:
        return docx_bytes
