window.onload = function () {
    obtenerUsuarios();
};

async function obtenerUsuarios() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerUsuarios');
        if (respuesta.ok) {
            const usuarios = await respuesta.json();

            new DataTable('#tablaUsuarios', {
                data: usuarios,
                columns: [
                    { data: 'nombre', title: 'Nombre' },
                    { data: 'rut', title: 'RUT' },
                    { data: 'correo', title: 'Correo' },
                    { data: 'telefono', title: 'Teléfono' },
                    { data: 'nacionalidad', title: 'Nacionalidad' },
                    { data: 'genero', title: 'Género' },
                    {
                        data: 'activo',
                        title: 'Activo',
                        render: function (data) {
                            return data ? 'Sí' : 'No';
                        }
                    }
                ],
                language: {
                    url: 'https://cdn.datatables.net/plug-ins/2.3.8/i18n/es-ES.json'
                }
            });
        }
    } catch (error) {
        console.log('Error cargando usuarios:', error);
    }
}
