const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const aplicacion = express();
const puerto = process.env.PORT || 3000;

// Middleware base para permitir peticiones desde el frontend y leer JSON

aplicacion.use(cors());
aplicacion.use(express.json());
aplicacion.use(express.urlencoded({ extended: true }));

// Conexión a MongoDB usando la base de datos local
mongoose.connect('mongodb://localhost:27017/eva3nosql')
    .then(() => console.log('Conexión Exitosa!'))
    .catch((error) => console.log('No ha sido posible conectarse con la DB, error ocurrido: ', error));

mongoose.connection.on('error', (error) => {
    console.log('Error en la conexión de MongoDB:', error.message);
});

const direccionSchema = new mongoose.Schema({
    comuna: { type: String, required: [true, 'La comuna es obligatoria.'], trim: true },
    calle: { type: String, required: [true, 'La calle es obligatoria.'], trim: true },
    numero: { type: String, required: [true, 'El número es obligatorio.'], trim: true },
    departamento: { type: String, trim: true }
}, { _id: false });

// Esquema del usuario: define los campos que se guardarán en la colección usuarios
const usuarioSchema = new mongoose.Schema({
    nombre: { type: String, required: [true, 'El nombre es obligatorio.'], trim: true },
    rut: { type: String, required: [true, 'El RUT es obligatorio.'], trim: true, unique: true },
    correo: {
        type: String,
        required: [true, 'El correo es obligatorio.'],
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'El correo no es válido.']
    },
    telefono: { type: String, trim: true },
    fechaNacimiento: {
        type: Date,
        required: [true, 'La fecha de nacimiento es obligatoria.'],
        validate: {
            validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()) && value <= new Date(),
            message: 'La fecha de nacimiento no puede ser futura.'
        }
    },
    nacionalidad: {
        type: String,
        required: [true, 'La nacionalidad es obligatoria.'],
        trim: true,
        uppercase: true,
        validate: {
            validator: (value) => /^[A-Z]{2}$/.test(value),
            message: 'La nacionalidad debe ser un código ISO Alpha-2.'
        }
    },
    genero: {
        type: String,
        enum: {
            values: ['M', 'F', 'O'],
            message: 'El género debe ser M, F u O.'
        }
    },
    direccion: { type: direccionSchema, required: [true, 'La dirección es obligatoria.'] },
    contrasena: { type: String, required: [true, 'La contraseña es obligatoria.'] },
    fechaRegistro: { type: Date, default: Date.now },
    activo: { type: Boolean, default: true }
});

// Esquema del proyecto: define los campos para la colección proyectos
const proyectoSchema = new mongoose.Schema({
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: [true, 'El usuario es obligatorio.'] },
    nombre: { type: String, required: [true, 'El nombre del proyecto es obligatorio.'], trim: true },
    descripcion: { type: String, required: [true, 'La descripción es obligatoria.'], trim: true },
    fechaInicio: { type: Date, required: [true, 'La fecha de inicio es obligatoria.'] },
    fechaFin: { type: Date },
    estado: {
        type: String,
        required: [true, 'El estado es obligatorio.'],
        enum: {
            values: ['Pendiente', 'En progreso', 'Finalizado'],
            message: 'El estado debe ser Pendiente, En progreso o Finalizado.'
        }
    },
    presupuesto: { type: Number, required: [true, 'El presupuesto es obligatorio.'], min: [0, 'El presupuesto no puede ser negativo.'] },
    prioridad: {
        type: String,
        required: [true, 'La prioridad es obligatoria.'],
        enum: {
            values: ['Baja', 'Media', 'Alta'],
            message: 'La prioridad debe ser Baja, Media o Alta.'
        }
    },
    categoria: { type: String, required: [true, 'La categoría es obligatoria.'], trim: true },
    avance: { type: Number, required: [true, 'El avance es obligatorio.'], min: [0, 'El avance no puede ser menor a 0.'], max: [100, 'El avance no puede ser mayor a 100.'] }
});

const Usuario = mongoose.model('Usuario', usuarioSchema, 'usuarios');
const Proyecto = mongoose.model('Proyecto', proyectoSchema, 'proyectos');

// Ruta para registrar un usuario
aplicacion.post('/guardarUsuario', async (req, res) => {
    try {
        const { nombre, rut, correo, telefono, fechaNacimiento, nacionalidad, genero, direccion, contrasena, activo } = req.body;
        const direccionUsuario = typeof direccion === 'string' ? JSON.parse(direccion) : direccion;

        if (!nombre || !rut || !correo || !fechaNacimiento || !nacionalidad || !contrasena || !direccionUsuario) {
            return res.status(400).json({ mensaje: 'Faltan datos obligatorios del usuario.' });
        }

        const contrasenaHash = await bcrypt.hash(contrasena, 10);

        const nuevoUsuario = new Usuario({
            nombre,
            rut,
            correo,
            telefono,
            fechaNacimiento: new Date(fechaNacimiento),
            nacionalidad: String(nacionalidad).trim().toUpperCase(),
            genero,
            direccion: direccionUsuario,
            contrasena: contrasenaHash,
            activo: activo !== undefined ? activo : true
        });

        await nuevoUsuario.save();

        res.status(201).json({ mensaje: 'Usuario registrado correctamente.', usuario: nuevoUsuario });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                mensaje: 'Datos inválidos.',
                errores: Object.values(error.errors).map((item) => item.message)
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({ mensaje: 'El RUT ya está registrado.' });
        }

        res.status(500).json({ mensaje: 'No se pudo guardar el usuario.', error });
    }
});

// Ruta para listar los usuarios registrados
aplicacion.get('/obtenerUsuarios', async (req, res) => {
    try {
        const usuarios = await Usuario.find({}, { contrasena: 0 }).sort({ nombre: 1 });
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ mensaje: 'No se pudieron obtener los usuarios.', error });
    }
});

// Ruta para guardar un proyecto asociado a un usuario
aplicacion.post('/guardarProyecto', async (req, res) => {
    try {
        const { usuario, nombre, descripcion, fechaInicio, fechaFin, estado, presupuesto, prioridad, categoria, avance } = req.body;

        if (!usuario || !nombre || !descripcion || !fechaInicio || !estado || presupuesto === undefined || !prioridad || !categoria || avance === undefined) {
            return res.status(400).json({ mensaje: 'Faltan datos obligatorios del proyecto.' });
        }

        if (!mongoose.Types.ObjectId.isValid(usuario)) {
            return res.status(400).json({ mensaje: 'El usuario no tiene un formato válido.' });
        }

        const nuevoProyecto = new Proyecto({
            usuario,
            nombre,
            descripcion,
            fechaInicio,
            fechaFin: fechaFin || null,
            estado,
            presupuesto: Number(presupuesto),
            prioridad,
            categoria,
            avance: Number(avance)
        });

        await nuevoProyecto.save();

        res.status(201).json({ mensaje: 'Proyecto guardado correctamente.', proyecto: nuevoProyecto });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                mensaje: 'Datos inválidos.',
                errores: Object.values(error.errors).map((item) => item.message)
            });
        }

        res.status(500).json({ mensaje: 'No se pudo guardar el proyecto.', error });
    }
});

// Ruta para obtener los proyectos y unirlos con los datos del usuario mediante aggregate + $lookup
aplicacion.get('/obtenerProyectos', async (req, res) => {
    try {
        const proyectos = await Proyecto.aggregate([
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuario',
                    foreignField: '_id',
                    as: 'usuarioInfo'
                }
            },
            {
                $unwind: {
                    path: '$usuarioInfo',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    _id: 1,
                    nombre: 1,
                    descripcion: 1,
                    estado: 1,
                    prioridad: 1,
                    presupuesto: 1,
                    avance: 1,
                    fechaInicio: 1,
                    fechaFin: 1,
                    categoria: 1,
                    nombreUsuario: { $ifNull: ['$usuarioInfo.nombre', 'Sin usuario'] },
                    rutUsuario: { $ifNull: ['$usuarioInfo.rut', ''] },
                    correoUsuario: { $ifNull: ['$usuarioInfo.correo', ''] }
                }
            },
            {
                $sort: { fechaInicio: -1 }
            }
        ]);

        res.json(proyectos);
    } catch (error) {
        res.status(500).json({ mensaje: 'No se pudieron obtener los proyectos.', error });
    }
});

aplicacion.listen(puerto, 'localhost', () => {
    console.log(`Servidor corriendo en el puerto ${puerto}`);
});