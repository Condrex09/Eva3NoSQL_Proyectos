window.onload = function () {
    // Carga la lista de proyectos al abrir la vista
    obtenerDataProyectos();
};

async function obtenerDataProyectos() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerProyectos');
        if (respuesta.ok) {
            const proyectos = await respuesta.json();

            // Crea la tabla con DataTables y muestra los proyectos obtenidos desde la API
            new DataTable('#tablaProyectos', {
                data: proyectos,
                columns: [
                    { data: 'nombre', title: 'Nombre Proyecto' },
                    { data: 'descripcion', title: 'Descripción' },
                    { data: 'estado', title: 'Estado' },
                    { data: 'prioridad', title: 'Prioridad' },
                    { data: 'presupuesto', title: 'Presupuesto', render: formatMoneda },
                    { data: 'avance', title: 'Avance', render: formatAvance },
                    { data: 'nombreUsuario', title: 'Nombre Usuario' },
                    { data: 'rutUsuario', title: 'Rut' },
                    { data: 'correoUsuario', title: 'Correo' }
                ],
                language: {
                    url: 'https://cdn.datatables.net/plug-ins/2.3.8/i18n/es-ES.json'
                }
            });
        }
    } catch (error) {
        console.log('Error al cargar los proyectos: ', error);
    }
}

function formatMoneda(data) {
    return `$${Number(data).toLocaleString('es-CL')}`;
}

function formatAvance(data) {
    return `${Number(data)}%`;
}