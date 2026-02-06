import json
from pypdf import PdfReader
import re

def extract_test():
    reader = PdfReader('Recopilatorio-test-auxiliar-administrativo.pdf')
    
    # Primera Parte: Normativa y Psicotécnicos (pág 4 a 10)
    # Segunda Parte: Atenc. Ciudadana, Doc. y Archivo e Informática (pág 11 a 16)
    # Respuestas de la segunda parte en pág 17
    # Nota: pypdf usa índices 0, así que pág 4 es index 3
    
    text_content = ""
    for i in range(3, 17): # Páginas 4 a 17 (índices 3 a 16)
        text_content += reader.pages[i].extract_text() + "\n"

    # Estructura del JSON
    test_data = {
        "titulo": "28749-C2 AGE 2024 - Examen Real Extraordinario AGE C2 Turno Libre - 7feb25",
        "partes": [
            {
                "nombre": "Primera Parte: Normativa y Psicotécnicos",
                "preguntas": []
            },
            {
                "nombre": "Segunda Parte: Atenc. Ciudadana, Doc. y Archivo e Informática",
                "preguntas": []
            }
        ]
    }

    # Procesar Primera Parte (Preguntas 1 a 60 + Reserva R1 a R5)
    # Las respuestas están en la página 11 del PDF (índice 10) para la primera parte
    # Las respuestas de la segunda parte están en la página 17 (índice 16)
    
    # Extraer respuestas de la primera parte (pág 11)
    respuestas_p1_raw = reader.pages[10].extract_text()
    # Patrón como 1-A-2-C...
    respuestas_p1 = dict(re.findall(r'(\d+)-([A-D])', respuestas_p1_raw))
    respuestas_p1_reserva = dict(re.findall(r'R(\d+)-([A-D])', respuestas_p1_raw))

    # Extraer respuestas de la segunda parte (pág 17)
    respuestas_p2_raw = reader.pages[16].extract_text()
    respuestas_p2 = dict(re.findall(r'(\d+)-([A-D])', respuestas_p2_raw))
    respuestas_p2_reserva = dict(re.findall(r'R(\d+)-([A-D])', respuestas_p2_raw))

    # El procesamiento manual es necesario por la complejidad del formato
    # pero para este script generaremos una estructura base.
    # Dado que Cline puede leer el texto, voy a imprimir el texto extraído de las páginas relevantes
    # para asegurar que no me salto nada y luego construir el JSON.
    
    print("CONTENIDO EXTRAIDO EXITOSAMENTE")
    # Guardar temporalmente el texto para análisis si fuera necesario
    with open('temp_extracted.txt', 'w', encoding='utf-8') as f:
        f.write(text_content)

extract_test()
