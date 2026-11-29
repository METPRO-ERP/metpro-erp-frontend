# Manual de Usuario — METPRO ERP

Versión de borrador. Estado: en redacción por capítulos.

Este manual describe las pantallas y reglas del sistema tal como aparecen en la aplicación. Los nombres de botones, campos y mensajes están escritos exactamente como aparecen en pantalla. Si una pantalla no coincide con este manual, la aplicación es la referencia y el cambio debe reportarse.

Capturas: las marcas "[Captura: ...]" indican dónde irá una imagen. La versión 1 no incluye capturas.

## Índice

1. Acceso y roles
2. Panel
3. Clientes y contactos
4. Productos
5. Cotizaciones
6. Facturas
7. Conduces
8. Proyectos
9. Gastos
10. Reportes
11. Inventario
12. RFQ
13. Plantillas de cotización
14. Ajustes
15. Preguntas frecuentes y errores comunes

---

## 1. Acceso y roles

### Qué es

Es la pantalla donde se inicia sesión en METPRO ERP. Cada usuario entra con su usuario y su contraseña. El rol de cada usuario define qué pantallas y acciones puede usar.

[Captura: pantalla Iniciar sesión]

### Quién lo puede usar

Todo usuario que tenga una cuenta creada en el sistema.

### Paso a paso

Iniciar sesión:

1. Abra la dirección de METPRO ERP.
2. En el campo **Usuario**, escriba su usuario.
3. En el campo **Contraseña**, escriba su contraseña. Use el botón **Mostrar** para ver lo que escribió. Use **Ocultar** para ocultarlo.
4. Si quiere quedarse conectado en ese equipo, marque **Recordarme**.
5. Presione **Entrar**. Mientras el sistema valida los datos verá **Entrando...**.
6. Si el ingreso es correcto, el sistema muestra **Inicio de sesión exitoso** y abre el Panel.

Cerrar sesión:

1. En la parte superior derecha, presione **Cerrar sesión**.

Si la sesión expira, el sistema muestra: "Su sesión expiró. Inicie sesión nuevamente."

Roles del sistema:

| Rol (en pantalla) | Qué significa |
|---|---|
| usuario | Usa las pantallas de trabajo diario. No administra usuarios ni ajustes. |
| administrador | Puede aprobar y convertir cotizaciones, ver los ajustes y administrar usuarios. |
| superadministrador | Tiene todos los permisos del administrador. Es el único que puede crear o cambiar cuentas con rol superadministrador. |

Reglas de acceso que el sistema aplica:

- La página Ajustes solo la ven los administradores. Si un usuario sin permiso la abre, el sistema muestra: "Solo los administradores pueden ver los ajustes."
- La Gestión de usuarios solo la ve un administrador. Si no tiene acceso, el sistema muestra: "Esta sección es solo para administradores."
- Un administrador no puede actuar sobre cuentas con rol superadministrador. Esas cuentas muestran: "Solo superadministrador."
- Aprobar y convertir cotizaciones está reservado a administradores y superadministradores.

Crear un usuario (solo administrador):

1. Entre en **Ajustes**.
2. Abra **Usuarios**. La descripción del acceso dice: "Gestionar usuarios, contraseñas y accesos".
3. Presione **Nuevo usuario**.
4. Complete los campos de la cuenta y elija el **Rol**.

Editar, activar, desactivar o restablecer un usuario (solo administrador):

1. En la lista de **Usuarios**, use la columna **Acciones**.
2. Para cambiar datos, presione **Editar**. Puede cambiar **Nombre completo**, **Correo** y **Rol**.
3. Para dejar de permitir el acceso, presione **Desactivar**. Para permitirlo otra vez, presione **Activar**. La columna **Activo** muestra **Sí** o **No**.
4. Para cambiar la contraseña, presione **Restablecer contraseña**. La contraseña nueva debe tener al menos el mínimo de caracteres que indica el sistema y debe coincidir en ambos campos.
5. Para borrar un usuario, presione **Eliminar** y confirme. El sistema advierte que la acción no se puede deshacer.

[Captura: pantalla Gestión de usuarios]

### Reglas que no se pueden romper

- No comparta su usuario ni su contraseña.
- Una cuenta desactivada no puede iniciar sesión. El sistema responde que la cuenta está deshabilitada.
- Eliminar un usuario no se puede deshacer. Antes de eliminar, use **Desactivar** si solo necesita quitar el acceso.
- Un administrador no puede modificar una cuenta superadministrador.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Su sesión expiró. Inicie sesión nuevamente." | Vuelva a iniciar sesión. |
| "Espere un momento antes de intentarlo de nuevo." | Espere un momento y vuelva a intentar. No repita el intento de forma continua. |
| "Error al iniciar sesión" | Revise el usuario y la contraseña. Si el problema continúa, avise a un administrador. |
| "Esta sección es solo para administradores." | Su rol no tiene acceso a esa sección. Pida el cambio a un administrador. |
| "Solo los administradores pueden ver los ajustes." | Su rol no tiene acceso a Ajustes. |
| "Las contraseñas no coinciden." | Escriba la misma contraseña en los dos campos. |
| "La contraseña debe tener al menos ... caracteres." | Use una contraseña más larga. |
| "Ingrese un correo válido." | Revise que el correo tenga el formato correcto. |

