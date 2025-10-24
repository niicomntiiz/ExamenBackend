import express from "express";
import cors from "cors";
import axios from "axios";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

type LD = {
    id: number,
    filmName: string,
    rotationType: "CAV" | "CLV",
    region: string,
    lengthMinutes: number,
    videoFormat: "NTSC" | "PAL"
}

let discos: LD[] = [
    {id: 1, filmName: "Titanic", rotationType: "CAV", region: "NA", lengthMinutes: 180, videoFormat: "PAL"},
    {id: 2, filmName: "Lo imposiblle", rotationType: "CLV", region: "EU", lengthMinutes: 200, videoFormat: "NTSC"}
]

//Devuelve todos los discos
app.get("/ld", (req, res) => {
    res.json(discos)
})

//Devuelve el disco que coincide con el id
app.get("/ld/:id", (req, res) =>{
    const id = Number(req.params.id);
    const disco = discos.find((t) => t.id === id);

    if (disco) {
        res.json(disco);
    } else {
        res.status(404).json({ message: "Disco no encontrado" });
  }
})

app.post("/ld", (req, res) =>{
    const {id, filmName, rotationType, region, lengthMinutes, videoFormat} = req.body;

    if(!filmName || !rotationType || !region || typeof(lengthMinutes) !== "number" || !videoFormat){
        return res.status(400).json({ message: "Datos inválidos" })
    }

    const newId = discos.length + 1;

    const newDisco: LD = {
        id: newId,
        filmName,
        rotationType,
        region,
        lengthMinutes,
        videoFormat
    }

    discos.push(newDisco);
    res.status(201).json(newDisco)
})

app.delete("/ld/:id", (req, res) =>{
    const id = Number(req.params.id);
    const index = discos.findIndex((t) => t.id === id)

    if(index === -1){
        return res.status(404).json({message: "Disco no encontrado"})
    }

    discos.splice(index, 1)
    res.status(200).json({message: "Disco eliminado correctamente"})
})

app.listen(port, async () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);

  await new Promise((r) => setTimeout(r, 1000));

  await pruebaApi();
});

async function pruebaApi() {
    try{
        console.log("\nLista inicial de equipos:");
        let res = await axios.get(`http://localhost:${port}/ld`);
        console.log(res.data);

        console.log("\nAñadir nuevo disco:");
        const newDisco = {filmName: "Tron", rotationType: "CAV", region: "NA", lengthMinutes: 180, videoFormat: "PAL"};
        res = await axios.post(`http://localhost:${port}/ld`, newDisco);
        const created = res.data;
        console.log("Creado: ", created);

        console.log("\nComprobamos que el equipo está añadido:");
        res = await axios.get(`http://localhost:${port}/ld`);
        console.log(res.data)

        console.log("\nEliminar el equipo añadido:");
        await axios.delete(`http://localhost:${port}/ld/${created.id}`);

        console.log("\nLista final: ");
        res = await axios.get(`http://localhost:${port}/ld`);
        console.log(res.data)

        console.log("\nFin de la prueba de la API")
    } catch(error: any){
        console.error("Error en la API:", error.message)
    }
}