from pathlib import Path
from typing import IO

from PyPDF2 import PdfReader
from docx import Document


def read_text_file(file: IO[bytes]) -> str:
    file.seek(0)
    raw = file.read()
    return raw.decode("utf-8", errors="ignore")


def read_pdf_file(file: IO[bytes]) -> str:
    file.seek(0)
    reader = PdfReader(file)
    pages = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            pages.append(text)
    return "\n".join(pages)


def read_docx_file(file: IO[bytes]) -> str:
    file.seek(0)
    document = Document(file)
    paragraphs = [paragraph.text for paragraph in document.paragraphs if paragraph.text]
    return "\n".join(paragraphs)


def extract_text_from_upload(filename: str, file: IO[bytes]) -> str:
    lower_name = Path(filename).suffix.lower()
    if lower_name == ".txt":
        return read_text_file(file)
    if lower_name == ".pdf":
        return read_pdf_file(file)
    if lower_name == ".docx":
        return read_docx_file(file)
    if lower_name in {".mp3", ".wav", ".mp4"}:
        return generate_media_transcript(filename)
    return read_text_file(file)


def generate_media_transcript(filename: str) -> str:
    return (
        f"[Transcript placeholder for media file '{filename}']\n"
        "Speech-to-text processing is not enabled in this demo, but the project intelligence engine "
        "will treat this as a meeting transcript and extract tasks, decisions, dependencies, and risks."
    )
