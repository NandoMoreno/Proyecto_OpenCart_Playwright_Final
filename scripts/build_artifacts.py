from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter


# ROOT apunta a la carpeta principal del proyecto, sin importar desde donde
# se ejecute el script. Asi las rutas data/ y docs/ siempre quedan correctas.
ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data"
DOCS_DIR = ROOT / "docs"


def style_worksheet(ws):
    """Aplica formato simple y legible a una hoja de Excel."""
    # Color y fuente usados para los encabezados de cada hoja.
    header_fill = PatternFill("solid", fgColor="1F4E78")
    header_font = Font(color="FFFFFF", bold=True)

    # Congela la primera fila para que los encabezados siempre queden visibles.
    ws.freeze_panes = "A2"

    for cell in ws[1]:
        # Formato de encabezado: fondo azul, texto blanco y centrado.
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    for row in ws.iter_rows(min_row=2):
        for cell in row:
            # Las celdas de datos se dejan con ajuste de texto para evitar cortes.
            cell.alignment = Alignment(vertical="top", wrap_text=True)

    for column_cells in ws.columns:
        # Ajuste manual de ancho con limites para que no queden columnas enormes.
        max_length = 0
        column = column_cells[0].column
        for cell in column_cells:
            max_length = max(max_length, len(str(cell.value or "")))
        ws.column_dimensions[get_column_letter(column)].width = min(max(max_length + 2, 12), 42)


def create_input_data():
    """Crea inputData.xlsx con las hojas exigidas por el proyecto."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    wb = Workbook()

    # Hoja 1: datos base para registro de usuarios.
    ws = wb.active
    ws.title = "UsuariosRegistro"
    ws.append(
        [
            "caseId",
            "firstName",
            "lastName",
            "emailPrefix",
            "emailDomain",
            "telephone",
            "password",
            "subscribe",
            "privacyPolicy",
            "expectedMessage",
        ]
    )
    ws.append(
        [
            "REG-001",
            "Juan",
            "Pruebas",
            "juan.pruebas",
            "example.com",
            "3001234567",
            "Password123!",
            "true",
            "true",
            "Congratulations! Your new account has been successfully created!",
        ]
    )
    ws.append(
        [
            "REG-002",
            "Maria",
            "Calidad",
            "maria.calidad",
            "example.com",
            "3007654321",
            "Password123!",
            "false",
            "true",
            "Congratulations! Your new account has been successfully created!",
        ]
    )
    style_worksheet(ws)

    # Hoja 2: datos para login positivo y negativo.
    ws = wb.create_sheet("LoginData")
    ws.append(["caseId", "email", "password", "expectedResult", "expectedMessage"])
    ws.append(["LOG-001", "dynamic-user-created-during-test", "Password123!", "success", "My Account"])
    ws.append(
        [
            "LOG-002",
            "usuario.invalido@example.com",
            "ClaveIncorrecta123!",
            "error",
            "Warning: No match for E-Mail Address and/or Password.",
        ]
    )
    style_worksheet(ws)

    # Hoja 3: productos usados por los casos de busqueda y carrito.
    ws = wb.create_sheet("ProductosBusqueda")
    ws.append(["caseId", "productName", "quantity", "expectedResult"])
    ws.append(["PROD-001", "MacBook", 1, "Producto visible y agregado al carrito"])
    ws.append(["PROD-002", "iPhone", 1, "Producto visible y agregado al carrito"])
    style_worksheet(ws)

    wb.save(DATA_DIR / "inputData.xlsx")


def create_output_data():
    """Crea outputData.xlsx con las hojas donde los tests escriben resultados."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    wb = Workbook()

    # Hoja donde resultRecorder.ts escribe el estado final de cada caso.
    ws = wb.active
    ws.title = "ResultadosEjecucion"
    ws.append(["Fecha", "Caso", "Escenario", "Estado", "Detalle", "DuracionMs", "Navegador"])
    style_worksheet(ws)

    # Hoja donde search.spec.ts y cart.spec.ts escriben productos procesados.
    ws = wb.create_sheet("ProductosAgregados")
    ws.append(["Fecha", "Producto", "Cantidad", "Precio", "Estado", "Detalle"])
    style_worksheet(ws)

    wb.save(DATA_DIR / "outputData.xlsx")


def add_heading(document, text, level):
    """Agrega un titulo azul con el nivel de encabezado indicado."""
    paragraph = document.add_heading(text, level=level)
    for run in paragraph.runs:
        run.font.name = "Arial"
        run.font.color.rgb = RGBColor(31, 78, 121)
    return paragraph


def add_bullet(document, text):
    """Agrega una viñeta con fuente consistente para el documento tecnico."""
    paragraph = document.add_paragraph(style="List Bullet")
    paragraph.paragraph_format.space_after = Pt(2)
    run = paragraph.add_run(text)
    run.font.name = "Arial"
    run.font.size = Pt(10)


def create_docx():
    """Crea el documento tecnico de 1-2 paginas."""
    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    document = Document()

    for section in document.sections:
        # Margenes compactos para que el documento tecnico quede en 1-2 paginas.
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.8)
        section.right_margin = Inches(0.8)

    styles = document.styles
    # Fuente base del documento.
    styles["Normal"].font.name = "Arial"
    styles["Normal"].font.size = Pt(10)

    # Titulo principal del documento.
    title = document.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_run = title.add_run("Documento tecnico - Framework E2E OpenCart")
    title_run.bold = True
    title_run.font.name = "Arial"
    title_run.font.size = Pt(18)
    title_run.font.color.rgb = RGBColor(31, 78, 121)

    # Subtitulo con tecnologia y contexto academico.
    subtitle = document.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle_run = subtitle.add_run("Playwright + TypeScript + Excel | Calidad y Pruebas de Software")
    subtitle_run.font.name = "Arial"
    subtitle_run.font.size = Pt(10)

    add_heading(document, "1. Vision general", 1)
    p = document.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.add_run(
        "El proyecto implementa una suite E2E para OpenCart Demo usando Playwright y TypeScript. "
        "Valida registro, login, busqueda, agregado al carrito y verificacion del carrito. "
        "Los datos se leen desde inputData.xlsx y los resultados se escriben en outputData.xlsx."
    )

    add_heading(document, "2. Decisiones arquitectonicas", 1)
    add_bullet(document, "Page Object Model: separa interaccion de UI y logica de pruebas.")
    add_bullet(document, "Fixtures: inyectan RegisterPage, LoginPage, SearchPage y CartPage en cada test.")
    add_bullet(document, "Selectores centralizados: rutas, textos y CSS estables estan en selectors.ts.")
    add_bullet(document, "TypeScript strict: interfaces claras y sin uso de any.")
    add_bullet(document, "Sin hard waits: la sincronizacion usa auto-waits y assertions de Playwright.")

    add_heading(document, "3. Estrategia de datos", 1)
    # Tabla resumen de entrada/salida para explicar la estrategia Excel.
    table = document.add_table(rows=1, cols=3)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "Archivo / hoja"
    hdr[1].text = "Uso"
    hdr[2].text = "Detalle"

    rows = [
        ("inputData.xlsx / UsuariosRegistro", "Entrada", "Usuarios base; el email se vuelve unico en ejecucion."),
        ("inputData.xlsx / LoginData", "Entrada", "Credenciales para login exitoso e invalido."),
        ("inputData.xlsx / ProductosBusqueda", "Entrada", "Productos usados en busqueda, carrito y validacion."),
        ("outputData.xlsx / ResultadosEjecucion", "Salida", "Estado, duracion y detalle de cada caso."),
        ("outputData.xlsx / ProductosAgregados", "Salida", "Producto, cantidad, precio y resultado observado."),
    ]

    for row_values in rows:
        # Cada tupla de rows se convierte en una fila de la tabla.
        cells = table.add_row().cells
        for index, value in enumerate(row_values):
            cells[index].text = value

    for row in table.rows:
        # Se homologa la fuente de todas las celdas.
        for cell in row.cells:
            for paragraph in cell.paragraphs:
                for run in paragraph.runs:
                    run.font.name = "Arial"
                    run.font.size = Pt(8)

    add_heading(document, "4. Casos automatizados", 1)
    add_bullet(document, "CP-001: registro exitoso de usuario con datos desde Excel.")
    add_bullet(document, "CP-002: login exitoso con usuario creado durante la prueba.")
    add_bullet(document, "CP-003: login invalido y validacion del mensaje de advertencia.")
    add_bullet(document, "CP-004: busqueda de producto y agregado al carrito.")
    add_bullet(document, "CP-005: verificacion de productos, cantidades y precios en carrito.")

    add_heading(document, "5. Desafios resueltos", 1)
    p = document.add_paragraph()
    p.add_run(
        "Se evitaron correos duplicados mediante userBuilder.ts, se aislaron datos para ejecucion paralela "
        "y se implemento un bloqueo .lock para escribir en outputData.xlsx sin corromper el archivo. "
        "La suite queda lista para ejecutarse en Chromium y generar evidencias automaticas: reporte HTML, "
        "capturas, videos y trazas en caso de fallo."
    )

    document.save(DOCS_DIR / "Documento_Tecnico_OpenCart.docx")


def main():
    """Punto de entrada: genera Excel de entrada, Excel de salida y DOCX."""
    create_input_data()
    create_output_data()
    create_docx()


if __name__ == "__main__":
    main()
