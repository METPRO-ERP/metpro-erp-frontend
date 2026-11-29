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


---

## 2. Panel

### Qué es

El Panel es la pantalla de inicio. Muestra cifras resumidas y accesos directos a los módulos del sistema.

[Captura: pantalla Panel]

### Quién lo puede usar

Todos los usuarios con sesión iniciada. Algunos accesos solo los ven los administradores.

### Paso a paso

Usar el Panel:

1. Revise las tarjetas de cifras en la parte superior.
2. Revise las listas **Cotizaciones Recientes**, **Facturas Recientes** y **Gastos Recientes**.
3. Para entrar a un módulo, presione su tarjeta.

Tarjetas de cifras que muestra el sistema:

| Tarjeta | Qué muestra |
|---|---|
| Clientes | Número de clientes. |
| Cotizaciones Pendientes | Cotizaciones pendientes. |
| Facturas Abiertas | Facturas abiertas. |
| Gastos Totales | Total de gastos. |
| Cobrado (pagos recibidos, con ITBIS) | Pagos recibidos, con ITBIS. |
| Gastos del Mes | Gastos del mes en curso. |
| Ganancia Neta (cobrado sin ITBIS − gastos) | Pagos recibidos sin ITBIS menos gastos. |

Tarjetas de módulos. Son diez, en este orden:

1. Clientes
2. Productos
3. Cotizaciones
4. Facturas
5. Proyectos
6. Gastos
7. Reportes
8. RFQ / P.O
9. Inventario
10. Ajustes

La tarjeta **Ajustes** solo la ven los administradores.

### Reglas que no se pueden romper

- El Panel solo muestra información. No cambia datos.
- Las cifras son un resumen. Para revisar un documento, abra el módulo correspondiente.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "No se pudieron cargar algunos datos; las cifras pueden estar incompletas." | Recargue la página. Si el mensaje continúa, avise a un administrador. |
| Una cifra aparece en cero o no coincide con lo esperado | Revise el módulo correspondiente antes de tomar una decisión. |

---

## 3. Clientes y contactos

### Qué es

Es el registro de los clientes de la empresa. Cada cliente tiene datos generales y uno o más contactos. Las cotizaciones y facturas se hacen a nombre de un cliente y de un contacto.

[Captura: pantalla Clientes]

### Quién lo puede usar

Todos los usuarios con sesión iniciada.

### Paso a paso

Crear un cliente:

1. Entre a **Clientes**.
2. Presione **Nuevo cliente**.
3. Complete **Nombre de la empresa \***. Es obligatorio.
4. Complete los demás campos que necesite: **Nombre del contacto**, **Correo**, **Teléfono**, **Dirección**, **RNC** y **Notas**.
5. Presione **Agregar cliente**.
6. El sistema muestra: "¡Cliente creado correctamente!"

Editar un cliente:

1. En la lista, abra el cliente.
2. Presione **Editar cliente**.
3. Cambie los datos y presione **Actualizar cliente**.
4. El sistema muestra: "¡Cliente actualizado correctamente!"

Importar clientes desde un archivo:

1. Presione **Importar CSV**.
2. Revise el resultado. El sistema muestra: "¡Clientes importados!"

Plazo y términos de pago por defecto:

- El campo **Plazo y términos de pago por defecto** se usa al crear cotizaciones nuevas.
- Cambiarlo no modifica cotizaciones ni facturas existentes. El sistema lo indica con la frase: "No cambia cotizaciones ni facturas existentes."

Eliminar un cliente:

1. Presione **Eliminar** en el cliente.
2. Confirme. El sistema muestra: "¿Eliminar este cliente? Esta acción no se puede deshacer."

### Reglas que no se pueden romper

- Eliminar un cliente no se puede deshacer.
- Para crear una cotización, el cliente debe tener al menos un contacto. Si no tiene contactos, el sistema muestra: "Este cliente no tiene contactos. Agregue contactos desde la página de Clientes."
- Los cambios en un cliente no alteran las cotizaciones ni facturas ya emitidas. [No verificado: confirmar en la aplicación.]

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Error al cargar los clientes. Intente de nuevo." | Recargue la página. |
| "Debe iniciar sesión para importar clientes" | Inicie sesión y repita la importación. |
| "Error al eliminar el cliente: ..." | Revise que el cliente no esté en uso y repita la acción. Si el error continúa, avise a un administrador. |

---

## 4. Productos

### Qué es

Es el catálogo de productos y precios que se usa en cotizaciones y facturas.

[Captura: pantalla Productos]

### Quién lo puede usar

Todos los usuarios con sesión iniciada.

### Paso a paso

Crear un producto:

1. Entre a **Productos**.
2. Presione **Agregar nuevo producto**.
3. Complete **Nombre del producto \*** y **Precio unitario \***. Son obligatorios.
4. Complete **Descripción** si la necesita.
5. Si el producto tiene medidas, use **Dimensiones (opcional)**. Puede completar **Largo**, **Ancho**, **Alto**, **Espesor**, **Área** y **Volumen**.
6. Presione **Agregar producto**.
7. El sistema muestra: "¡Producto creado correctamente!"

Editar un producto:

1. Presione **Editar** en el producto.
2. Cambie los datos y presione **Actualizar producto**.
3. El sistema muestra: "¡Producto actualizado correctamente!"

Importar productos desde un archivo:

1. Presione **Importar CSV**.
2. Seleccione un archivo con la opción **Seleccione un archivo CSV**.
3. Si el archivo tiene errores, el sistema muestra: "Error al importar el CSV: ..."

Eliminar un producto:

1. Presione **Eliminar** en el producto.
2. Confirme. El sistema muestra: "¿Eliminar este producto?"

### Reglas que no se pueden romper

- Un producto usado en cotizaciones o facturas no se borra. El sistema lo archiva y lo saca del catálogo. El sistema muestra: "Producto archivado: se usa en cotizaciones o facturas y sale del catálogo."
- Los cambios de precio afectan las cotizaciones nuevas. Las cotizaciones ya emitidas conservan sus precios. [No verificado: confirmar en la aplicación.]

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Error al eliminar el producto: ..." | Revise si el producto está en uso. Si está en uso, se archiva. |
| "Error: ..." al guardar | Revise que **Nombre del producto** y **Precio unitario** estén completos. |

---
