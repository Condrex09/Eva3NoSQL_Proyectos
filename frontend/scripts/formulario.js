window.onload = function () {
    // Carga los usuarios al abrir la página para poder asignarlos a un proyecto
    cargarUsuarios();
};

function validarFormulario() {
    const usuario = document.getElementById('selectUsuario');
    const nombre = document.getElementById('inputNombre');
    const descripcion = document.getElementById('inputDescripcion');
    const fechaInicio = document.getElementById('inputFechaInicio');
    const fechaFin = document.getElementById('inputFechaFin');
    const estado = document.getElementById('selectEstado');
    const presupuesto = document.getElementById('inputPresupuesto');
    const prioridad = document.getElementById('selectPrioridad');
    const categoria = document.getElementById('inputCategoria');
    const avance = document.getElementById('inputAvance');

    let formularioValido = true;

    if (!validarSelect(usuario)) { formularioValido = false; }
    if (!validarInput(nombre)) { formularioValido = false; }
    if (!validarInput(descripcion)) { formularioValido = false; }
    if (!validarInput(fechaInicio)) { formularioValido = false; }
    if (!validarSelect(estado)) { formularioValido = false; }
    if (!validarNumero(presupuesto)) { formularioValido = false; }
    if (!validarSelect(prioridad)) { formularioValido = false; }
    if (!validarInput(categoria)) { formularioValido = false; }
    if (!validarNumero(avance)) { formularioValido = false; }

    if (fechaFin.value && new Date(fechaFin.value) < new Date(fechaInicio.value)) {
        fechaFin.classList.add('alerta', 'is-invalid');
        formularioValido = false;
    } else {
        fechaFin.classList.remove('alerta', 'is-invalid');
    }

    if (Number(avance.value) < 0 || Number(avance.value) > 100) {
        avance.classList.add('alerta', 'is-invalid');
        formularioValido = false;
    } else {
        avance.classList.remove('alerta', 'is-invalid');
    }

    if (formularioValido) {
        const formulario = document.getElementById('formularioRegistro');
        const datosProyecto = Object.fromEntries(new FormData(formulario).entries());

        datosProyecto.presupuesto = Number(datosProyecto.presupuesto);
        datosProyecto.avance = Number(datosProyecto.avance);

        enviarDatos(datosProyecto);
    }
}

function validarInput(elemento) {
    if (elemento.value.trim() === '') {
        elemento.classList.add('alerta', 'is-invalid');
        return false;
    }

    elemento.classList.remove('alerta', 'is-invalid');
    elemento.classList.add('correcto', 'is-valid');
    return true;
}

function validarSelect(elemento) {
    if (elemento.value === '') {
        elemento.classList.add('alerta', 'is-invalid');
        return false;
    }

    elemento.classList.remove('alerta', 'is-invalid');
    elemento.classList.add('correcto', 'is-valid');
    return true;
}

function validarNumero(elemento) {
    if (isNaN(elemento.value) || Number(elemento.value) < 0) {
        elemento.classList.add('alerta', 'is-invalid');
        return false;
    }

    elemento.classList.remove('alerta', 'is-invalid');
    elemento.classList.add('correcto', 'is-valid');
    return true;
}

async function enviarDatos(datosProyecto) {
    // Envía el proyecto al backend para guardarlo en MongoDB
    try {
        const respuesta = await fetch('http://localhost:3000/guardarProyecto', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosProyecto)
        });

        if (respuesta.ok) {
            window.location.href = './listarProyectos.html';
        } else {
            const error = await respuesta.json();
            alert(error.mensaje || 'No se pudo guardar el proyecto.');
        }
    } catch (error) {
        console.log('Error al guardar el proyecto:', error);
        alert('No se pudo conectar con el servidor.');
    }
}

async function cargarUsuarios() {
    // Consulta los usuarios registrados y los muestra en el selector del formulario
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerUsuarios');
        if (respuesta.ok) {
            const usuarios = await respuesta.json();
            const select = document.getElementById('selectUsuario');

            usuarios.forEach((usuario) => {
                const option = document.createElement('option');
                option.value = usuario._id;
                option.textContent = usuario.nombre;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.log('Error al cargar usuarios:', error);
    }
}