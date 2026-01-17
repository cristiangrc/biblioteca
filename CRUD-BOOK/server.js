
import express from "express";
import pg from "pg";
import axios from "axios";
import bodyParser from "body-parser";

const app = express ();
const port = 3000;


const db = new pg.Client({

   user: "postgres",
   host: "localhost",
   database: "libros",
   password: "",
   port: 5432

});

db.connect();

app.use(express.static("public"));
app.use (express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.post("/api/libros", async (req, res) => {
    try {
        const { titulo, autor, isbn, calificacion, notas } = req.body;

        await db.query(
            "INSERT INTO books (titulo, autor, isbn, calificacion, notas) VALUES ($1, $2, $3, $4, $5)", 
            [titulo, autor, isbn, calificacion, notas]
        );

       
        res.status(201).json({ mensaje: "Libro guardado correctamente" });

    } catch (error) {
        //  Manejo de errores por si falla la base de datos
        console.error(error);
        res.status(404).json({ error: "Error al guardar el libro" });
    }
});

app.get("/api/libros", async (req, res) => {
    
    const result = await db.query("SELECT * FROM books");
    
    const libros = result.rows.map(libro => {
        // Con el ISBN de TU libro, pedimos portada a Open Library
        let portada = null;
        if (libro.isbn) {
            
            portada = `https://covers.openlibrary.org/b/isbn/${libro.isbn}-L.jpg`;
        }
        
        return {
            // Datos base de datos
            id: libro.id,
            titulo: libro.titulo,
            autor: libro.autor,
            isbn: libro.isbn,
            calificacion: libro.calificacion,
            notas: libro.notas,
            fecha: libro.fecha_lectura,
            
        };
    });
    
    res.json (libros)
})


app.put("/api/libros/:id", async (req, res) => {
  try {
    const Id = req.params.id;
    const { titulo, autor, isbn, calificacion, notas } = req.body;

    if (!titulo || !autor) {
      return res.status(400).json({ 
        success: false, 
        error: "Título y autor son requeridos" 
      });
    }

    const result = await db.query(
      "UPDATE books SET titulo = $1, autor = $2, isbn = $3, calificacion = $4, notas = $5 WHERE id = $6 RETURNING *",
      [titulo, autor, isbn, calificacion, notas, Id]
    );

    // Verificar si se actualizó
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: "Libro no encontrado" 
      });
    }

    res.status(200).json({
      success: true,
      message: "Libro actualizado exitosamente",
      libro: result.rows[0]
    });

  } catch (error) {
    console.error("Error al actualizar libro:", error);
    
    res.status(500).json({ 
      success: false, 
      error: "Error interno del servidor al actualizar el libro" 
    });
  } 
}); 

app.delete ("/api/libros/:id", async (req, res)=> {
const Id = req.params.id;
const result = await db.query("DELETE FROM books WHERE id = $1 RETURNING id", [Id]);

if (result.rows.length === 0) {
    return res.status(404).json({ success: false, error: "Libro no encontrado" });
}

res.json({ success: true, message: "Libro eliminado correctamente" });
    
})

app.get ("/", async (req, res)=>{
    res.render("index.ejs");
});

app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
});
