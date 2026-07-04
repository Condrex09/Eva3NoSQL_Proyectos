window.onload = function () {
    // Carga las opciones de nacionalidad al abrir la página
    cargarNacionalidades();
};

function cargarNacionalidades() {
    const select = document.getElementById('selectNacionalidad');
    const nacionalidades = ['CL', 'AR', 'PE', 'BO'];

    nacionalidades.forEach((codigo) => {
        const option = document.createElement('option');
        option.value = codigo;
        option.textContent = codigo;
        select.appendChild(option);
    });
}

async function guardarUsuario() {
    // Lee los datos del formulario y los prepara para enviarlos al backend
    const formulario = document.getElementById('formularioUsuario');
    const datos = Object.fromEntries(new FormData(formulario).entries());

    const direccion = {
        comuna: datos.comuna,
        calle: datos.calle,
        numero: datos.numero,
        departamento: datos.departamento
    };

    const payload = {
        nombre: datos.nombre,
        rut: datos.rut,
        correo: datos.correo,
        telefono: datos.telefono,
        fechaNacimiento: datos.fechaNacimiento,
        nacionalidad: datos.nacionalidad,
        genero: datos.genero,
        direccion,
        contrasena: datos.contrasena,
        activo: true
    };

    try {
        const respuesta = await fetch('http://localhost:3000/guardarUsuario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (respuesta.ok) {
            alert('Usuario registrado correctamente');
            formulario.reset();
        } else {
            const error = await respuesta.json();
            alert(error.mensaje || 'No se pudo registrar el usuario');
        }
    } catch (error) {
        console.log('Error registrando usuario:', error);
        alert('No se pudo conectar con el servidor');
    }
}
