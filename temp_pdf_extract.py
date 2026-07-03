from pathlib import Path
import PyPDF2

files = [
    'src/Admin Panel Scope Document.pdf',
    'src/Admin Panel Screen-Wise Field Scope.pdf'
]
for fname in files:
    path = Path(fname)
    print('\nFILE:', path.name)
    with open(path, 'rb') as f:
        reader = PyPDF2.PdfReader(f)
        for i, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ''
            print('---PAGE', i, '---')
            print(text[:1200].replace('\n', '\\n'))
            if i >= 2:
                break
