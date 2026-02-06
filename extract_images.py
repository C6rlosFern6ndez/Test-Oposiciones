import fitz # PyMuPDF
import os

def extract_images():
    pdf_path = "Recopilatorio-test-auxiliar-administrativo.pdf"
    output_dir = "auxiliar-administrativo/test1/images"
    
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    doc = fitz.open(pdf_path)
    
    # El test 1 está en las páginas 4 a 17 (índices 3 a 16)
    for page_index in range(3, 17):
        page = doc[page_index]
        image_list = page.get_images(full=True)
        
        if image_list:
            print(f"Página {page_index+1}: Encontradas {len(image_list)} imágenes.")
            for img_index, img in enumerate(image_list):
                xref = img[0]
                base_image = doc.extract_image(xref)
                image_bytes = base_image["image"]
                image_ext = base_image["ext"]
                
                image_filename = f"page_{page_index+1}_img_{img_index+1}.{image_ext}"
                with open(os.path.join(output_dir, image_filename), "wb") as f:
                    f.write(image_bytes)
                print(f"Guardada: {image_filename}")
        else:
            # Si no hay imágenes "objetos", intentaremos capturar la página completa si tiene tablas
            # ya que a veces las tablas no son imágenes sino dibujo vectorial
            # Pero el usuario pidió imágenes especialmente para los psicotécnicos.
            # En la página 9 y 10 hay tablas de psicotécnicos (Tabla Academia y Tabla Archivos)
            if page_index + 1 in [9, 10]:
                print(f"Página {page_index+1}: Capturando tabla como imagen...")
                pix = page.get_pixmap()
                image_filename = f"page_{page_index+1}_table.png"
                pix.save(os.path.join(output_dir, image_filename))
                print(f"Guardada: {image_filename}")

    doc.close()

if __name__ == "__main__":
    extract_images()
