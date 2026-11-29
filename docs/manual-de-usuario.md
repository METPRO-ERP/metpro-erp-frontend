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
8. Inventario
9. RFQ / P.O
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
- Los cambios en un cliente se reflejan en las cotizaciones y facturas ya emitidas. El sistema lee los datos del cliente en vivo.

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
- Las cotizaciones ya emitidas conservan sus precios. Cada línea guarda su precio al crearse.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Error al eliminar el producto: ..." | Revise si el producto está en uso. Si está en uso, se archiva. |
| "Error: ..." al guardar | Revise que **Nombre del producto** y **Precio unitario** estén completos. |

---

---

## 5. Cotizaciones

### Qué es

Es el documento de precio que se envía al cliente. Una cotización pasa por estados. Cuando se aprueba, puede convertirse en factura.

[Captura: pantalla Cotizaciones]

### Quién lo puede usar

Todos los usuarios para crear, editar y ver cotizaciones. Aprobar, rechazar y convertir en factura están reservados a administradores y superadministradores.

### Paso a paso

Crear una cotización:

1. Entre a **Cotizaciones** y presione **Nueva cotización**.
2. En **1. Cliente y contacto**, elija el cliente y el contacto.
3. En **2. Plantilla**, elija una plantilla. Si no necesita plantilla, use la opción **Cotización sin plantilla**.
4. Agregue los artículos. Puede tomarlos del catálogo de **Productos** o agregarlos a mano.
5. Si necesita descuento, use **Descuento**. Elija **Tipo de descuento** y escriba el **Valor del descuento**. Use **Sin descuento** si no aplica.
6. Use **Guardar borrador** para guardar sin finalizar.

Finalizar una cotización:

1. Revise la cotización. Revise la fecha **Válida hasta**.
2. Finalícela. La cotización pasa a **Final**.
3. Al finalizar, los artículos y cargos se bloquean. El sistema crea un enlace público.

Vista previa y descarga:

1. Presione **Vista previa PDF** para ver el documento.
2. Presione **Descargar PDF** para guardarlo.

Duplicar una cotización:

1. Presione **Duplicar**.
2. Elija **Mismo cliente y contacto** u **Otro cliente**.
3. El sistema crea un borrador nuevo con los mismos artículos y precios. La cotización original no cambia.

Aprobar, rechazar y convertir (administrador):

1. Presione **Aprobar cotización** o **Rechazar cotización**.
2. Para facturar una cotización aprobada, presione **Convertir en factura**. El sistema muestra: "¿Convertir la cotización ... en factura? Esta acción no se puede deshacer."
3. Cuando la cotización ya tiene factura, aparece **Ver factura**.

Eliminar una cotización:

1. Solo se pueden eliminar cotizaciones en **Borrador** o **Rechazada**.
2. Presione **Eliminar** y confirme.
3. Si la cotización tiene una factura, el sistema no la elimina. Muestra: "La cotización tiene una factura y no se puede eliminar".

Estados de la cotización:

| Estado (en pantalla) | Significado |
|---|---|
| Borrador | Puede editarse. |
| Final | Bloqueada. Tiene enlace público. |
| Enviada | Ya se envió al cliente. |
| Aprobada | Aprobada. Puede convertirse en factura. |
| Rechazada | Rechazada. No se puede reabrir. |
| Facturada | Ya tiene factura. |

### Reglas que no se pueden romper

- Solo las cotizaciones en **Borrador** se pueden editar. El sistema muestra: "Solo las cotizaciones en Borrador se pueden editar."
- Una cotización rechazada no se puede reabrir. Para rehacerla, use **Duplicar**.
- Una cotización finalizada tiene los artículos y cargos bloqueados.
- Convertir en factura no se puede deshacer.
- Solo se eliminan cotizaciones en Borrador o Rechazada. Una cotización con factura no se elimina.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Solo las cotizaciones en Borrador se pueden editar." | Duplique la cotización para hacer cambios. |
| "La cotización tiene una factura y no se puede eliminar" | La factura existe y la cotización no se elimina. Use **Ver factura** para revisarla. |
| "Solo se pueden eliminar cotizaciones en Borrador o Rechazadas" | Solo se eliminan cotizaciones en Borrador o Rechazada. |
| "Seleccione un cliente" | Elija un cliente antes de guardar. |
| "Esa fecha ya pasó. La cotización quedaría vencida." | Cambie la fecha **Válida hasta**. |
| "Error al guardar la cotización. Intente de nuevo." | Repita la acción. Si el error continúa, avise a un administrador. |
| "Un producto de esta cotización ya no existe. Quítelo e intente de nuevo." | Quite el producto de la lista de artículos y guarde. |

---

## 6. Facturas

### Qué es

Es el documento de cobro. Una factura se crea al convertir una cotización aprobada. Registra pagos y puede llevar un número de comprobante fiscal (NCF).

[Captura: pantalla Facturas]

### Quién lo puede usar

Todos los usuarios con sesión iniciada pueden ver facturas. Registrar pagos, anular pagos y corregir pagos están reservados a administradores y superadministradores.

### Paso a paso

Ver el estado de una factura:

1. Entre a **Facturas**.
2. Abra la factura. Revise **Cliente**, **Fecha**, **Estado**, **Creado por**, **NCF** y **Vence NCF**.
3. Revise **Totales**, **Pagado** y **Pendiente**.

Registrar un pago:

1. Abra la factura y presione **Registrar pago**.
2. Complete **Monto**, **Método de pago** y **Fecha de pago**.
3. Si lo necesita, escriba **Notas (opcional)**.
4. Guarde el pago. El pago aparece en **Historial de Pagos**.

Anular un pago:

1. En **Historial de Pagos**, presione **Anular pago**.
2. Escriba el **Motivo**.
3. Confirme. El pago anulado queda marcado así: "Anulado por <usuario>: <motivo>."

Corregir un pago (administrador):

1. Presione **Corregir pago** en el pago que necesita cambiar.
2. Escriba el motivo de la corrección.
3. Confirme. El sistema anula el pago original con ese motivo y registra el pago corregido, enlazado al pago original, en un solo paso.

Cambiar el estado desde la lista de facturas:

1. En la lista de **Facturas**, use el selector de estado.
2. Las opciones son **Pendiente**, **Vencida** y **Cancelada**.
3. Una factura marcada como **Cancelada** muestra la insignia "Cancelada". Pierde el selector de estado y la opción **Enviar al Cliente**.
4. Una factura cancelada conserva su NCF.

Imprimir o ver documentos:

1. Presione **Vista previa Factura** para ver la factura.
2. Presione **Vista previa Conduce** para ver el conduce vinculado.
3. En la vista previa, la opción **Imprimir sello de la empresa** viene marcada por defecto. Quítela si no necesita el sello.

Recibo:

1. Presione **Recibo** para ver el recibo de un pago.

Eliminar una factura con NCF:

- El sistema no la elimina. Muestra: "Esta factura tiene NCF. Use Anular en lugar de Eliminar."

Estados de la factura:

| Estado (en pantalla) | Significado |
|---|---|
| Pendiente | Sin pagar. |
| Vencida | Pasó la fecha de pago. |
| Pagada | Pagada en su totalidad. |
| Pago parcial | Pagada parcialmente. |
| Cancelada | Cancelada. Conserva su NCF. |

### Reglas que no se pueden romper

- Una factura con NCF no se elimina. Se cancela o se anula, y el NCF se conserva.
- El **Recibo** no es un documento fiscal. No reemplaza la factura.
- Cada recibo pertenece a un solo pago. Un pago anulado no emite recibo.
- Una factura cancelada no acepta nuevos pagos ni nuevos conduces.
- Un pago anulado queda registrado con su motivo y el usuario que lo anuló.
- Una secuencia fiscal vencida o agotada no permite emitir facturas. El sistema muestra: "La secuencia fiscal venció. No se pueden emitir facturas" o "La secuencia fiscal se agotó. No se pueden emitir facturas."

La secuencia fiscal se administra en Ajustes → Secuencia fiscal (NCF).

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Esta factura tiene NCF. Use Anular en lugar de Eliminar" | Use **Anular**. No intente eliminar la factura. |
| "No hay secuencia fiscal activa" | Avise a un administrador para activar la secuencia. |
| "La secuencia fiscal vence en menos de 30 días" | Avise a un administrador para renovar la secuencia. |
| "Quedan menos de 20 números en la secuencia" | Avise a un administrador para renovar la secuencia. |
| "Permisos insuficientes" | Su rol no puede hacer esa acción. Pida la acción a un administrador. |

---

## 7. Conduces

### Qué es

El conduce documenta lo que se entregó físicamente al cliente. Sale de las líneas de una cotización. No lleva pagos ni montos.

[Captura: pantalla Conduces de una cotización]

### Quién lo puede usar

Crear conduces: todos los usuarios con sesión iniciada. Anular un conduce: solo administradores.

### Paso a paso

Crear una entrega:

1. Abra la factura. La sección **Entregas (conduces)** está en el detalle de la factura. La cotización muestra solo el estado de entrega.
2. Revise **Estado de entrega** y las columnas **Cotizado**, **Entregado** y **Pendiente**.
3. Presione **Nueva entrega**.
4. En **Esta entrega**, escriba la cantidad de cada línea. Las cantidades no pueden superar lo pendiente.
5. Complete **Fecha de entrega** y, si lo necesita, **Notas (opcional)**.
6. Presione **Crear conduce**. El sistema muestra el número de líneas de la entrega.

Entregar todo lo pendiente:

1. Presione **Entregar todo lo pendiente**. El sistema prepara la entrega con todas las cantidades pendientes.
2. Revise y presione **Crear conduce**.

Entrega desde la cotización:

1. Si la cotización tiene factura, puede abrir el conduce desde el menú de la cotización.

Ver un conduce:

1. En **Conduces de esta cotización**, presione **Ver PDF**.
2. Use **Descargar** para guardar el documento o **Cerrar** para salir.

Anular un conduce:

1. En el conduce, presione **Anular**.
2. Escriba el **Motivo de la anulación**.
3. Presione **Confirmar anulación**.
4. El sistema muestra: "Conduce anulado. Las cantidades vuelven a pendiente."

Estados de entrega de la cotización:

| Estado (en pantalla) | Significado |
|---|---|
| Sin entregas | Ninguna línea se ha entregado. |
| Entrega parcial | Parte de las líneas se ha entregado. |
| Entregado | Todo lo cotizado se entregó. |

### Reglas que no se pueden romper

- El conduce no muestra precios ni montos.
- Una entrega no puede superar lo pendiente de cada línea.
- Anular un conduce devuelve las cantidades a pendiente.
- La anulación requiere un motivo.
- No se pueden crear conduces nuevos desde una factura cancelada.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Indique al menos una cantidad a entregar." | Escriba una cantidad en una línea. |
| "La cantidad supera lo pendiente." | Baje la cantidad al máximo pendiente. |
| "Indique una cantidad mayor que 0." | Corrija la cantidad marcada. |
| "Máximo 2 decimales." | Corrija la cantidad. |
| "Esta cotización no tiene items físicos para entregar." | La cotización no tiene artículos físicos. No se puede crear conduce. |
| "Todo lo cotizado ya fue entregado." | No hay pendiente. No se puede crear conduce. |
| "La factura está cancelada. No se pueden crear conduces nuevos desde ella." | Use una cotización o factura vigente. |
| "Indique el motivo de la anulación." | Escriba el motivo y confirme. |
| "Este conduce ya está anulado." | No requiere acción. |
| "No se pudo cargar el estado de entrega." | Recargue la página. |

---

## 8. Proyectos

### Qué es

Es el seguimiento de los trabajos aprobados. Relaciona cada proyecto con su cotización y su factura.

[Captura: pantalla Proyectos]

### Quién lo puede usar

Todos los usuarios con sesión iniciada.

### Paso a paso

Ver proyectos:

1. Entre a **Proyectos**.
2. Revise la lista. Cada proyecto muestra su **Cotización** y su **Factura**.

Crear un proyecto:

1. Presione **Nuevo proyecto**.
2. Complete **Nombre del proyecto**. Es obligatorio.
3. Elija el cliente. Es obligatorio.
4. Complete **Dirección de la obra**, **Descripción corta del trabajo** y **Presupuesto estimado** si los necesita.
5. Complete la fecha de inicio. Es obligatoria. Si pone fecha de fin, debe ser posterior a la de inicio.
6. Guarde el proyecto. El sistema muestra: "Proyecto creado".

Los proyectos también se crean solos al aprobar una cotización.

Estados del proyecto (en pantalla):

| Estado | Significado |
|---|---|
| Pendiente | Sin iniciar. |
| Planificación | En planificación. |
| En progreso | En ejecución. |
| En pausa | Detenido temporalmente. |
| Completado | Terminado. |
| Cancelado | Cancelado. |

En la lista, un proyecto sin factura muestra "Aún sin factura". Un proyecto creado a mano muestra "Creado manualmente".

Eliminar un proyecto:

1. Presione **Eliminar**.
2. Confirme. El sistema advierte: "¿Eliminar este proyecto? Esta acción no se puede deshacer."

Nota: Órdenes de trabajo, materiales y tareas aparecen en el sistema como "Próximamente". No hay pasos para ellas en esta versión.

### Reglas que no se pueden romper

- Eliminar un proyecto no se puede deshacer.
- La fecha de fin debe ser posterior a la fecha de inicio.
- Los proyectos de cotizaciones aprobadas se crean solos. No cree un duplicado a mano sin revisar la lista.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "El nombre es obligatorio" | Escriba el nombre del proyecto. |
| "Selecciona un cliente" | Elija el cliente. |
| "La fecha de inicio es obligatoria" | Escriba la fecha de inicio. |
| "La fecha de fin debe ser posterior a la fecha de inicio" | Corrija la fecha de fin. |
| "No se pudieron cargar los proyectos" | Recargue la página. |
| "No se pudo guardar el proyecto" | Repita la acción. Si el error continúa, avise a un administrador. |
| "Proyecto no encontrado" | El proyecto ya no existe. Vuelva a la lista. |

---

## 9. Gastos

### Qué es

Es el registro de los gastos operativos de la empresa. Permite filtrarlos y exportarlos a un archivo CSV.

[Captura: pantalla Gastos]

### Quién lo puede usar

Agregar y editar gastos: cualquier usuario con sesión iniciada. Eliminar un gasto: solo administradores.

### Paso a paso

Agregar un gasto:

1. Entre a **Gastos** y presione **Agregar Gasto**.
2. Complete los campos del gasto: **Fecha**, **Categoría**, **Descripción**, **Monto** y **Método de pago**.
3. Si el gasto corresponde a un proyecto o a una cotización, complete **ID de proyecto** o **ID de cotización**.
4. Guarde. El sistema muestra: "Gasto agregado correctamente."

Filtrar gastos:

1. Use **Filtros** para limitar la lista.

Exportar gastos:

1. Presione **Exportar CSV**.
2. Si no hay gastos en el filtro, el sistema muestra: "No hay gastos para exportar".

Eliminar un gasto (solo administradores):

1. Presione **Eliminar** en el gasto.
2. Confirme. El sistema muestra: "¿Eliminar este gasto?"

### Reglas que no se pueden romper

- Eliminar un gasto es permanente. No se puede recuperar desde el sistema.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Error al crear el gasto: ..." | Revise los campos y repita la acción. |
| "Error al eliminar el gasto: ..." | Repita la acción. Si el error continúa, avise a un administrador. |
| "No hay gastos para exportar" | Cambie los filtros y repita la exportación. |

---

## 10. Reportes

### Qué es

Son análisis de cotizaciones, ingresos, clientes, proyectos, gastos y productos. Cada reporte se genera con un rango de fechas y puede exportarse a CSV.

[Captura: pantalla Reportes]

### Quién lo puede usar

Todos los usuarios con sesión iniciada.

### Paso a paso

Generar un reporte:

1. Entre a **Reportes**.
2. Elija el tipo de reporte. Los tipos son:
   - Resumen de cotizaciones
   - Reporte de ingresos
   - Actividad de clientes
   - Rentabilidad del Proyecto
   - Rentabilidad por Cliente
   - Gastos por Categoría
   - Rentabilidad de Productos
   - Variación del Proyecto
3. Elija el rango de fechas. Si no lo elige, el sistema muestra: "Seleccione las fechas de inicio y fin".
4. Elija **Cliente** si el reporte lo admite. El filtro **Cliente** aplica a seis de los ocho reportes. No aplica a **Gastos por Categoría** ni a **Rentabilidad de Productos**. Use **Todos los clientes** para ver todos los clientes.
5. Presione **Generar reporte**.
6. Para guardar el resultado, presione **Exportar CSV**.

Lectura del reporte "Resumen de cotizaciones":

- **Total de cotizaciones**.
- **Desglose por estado**, con las columnas **Estado**, **Cantidad** y **Porcentaje**.

Lectura del reporte "Reporte de ingresos":

- **Ingresos totales** y **Desglose de ingresos**.

Lectura del reporte "Actividad de clientes":

- **Clientes activos**, **Total cotizado** y **Última cotización** por cliente.

### Reglas que no se pueden romper

- Los reportes solo leen datos. No cambian registros.
- Un valor sin datos aparece como "N/D".

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Seleccione las fechas de inicio y fin" | Elija el rango de fechas. |
| El reporte no muestra datos | Amplíe el rango de fechas o cambie el filtro de cliente. |

---

## 11. Inventario

### Qué es

Es el control de existencias de materia prima y consumibles. Registra entradas, salidas a trabajo, ajustes y cargas iniciales. También muestra lotes, excepciones de stock y existencias por almacén.

[Captura: pantalla Inventario]

### Quién lo puede usar

Todos los usuarios con sesión iniciada para ver el inventario. Crear y editar artículos está reservado a administradores: "Solo un administrador puede crear artículos." y "Solo un administrador puede editar artículos."

### Paso a paso

Crear un artículo (administrador):

1. Entre a **Inventario** y presione **Nuevo artículo**.
2. Complete **Código**, **Nombre**, **Unidad** y **Tipo**. El tipo puede ser **Materia prima o consumible**.
3. Guarde el artículo.

Registrar un movimiento:

1. Abra el artículo y revise **Existencia** y **Costo prom.**
2. Presione el botón de movimiento y elija el **Tipo de movimiento**:
   - Entrada
   - Salida a trabajo
   - Ajuste
   - Carga inicial
3. Complete **Cantidad** y, si es una entrada, **Costo de entrada**.
4. Escriba **Motivo / nota**.
5. Guarde. El movimiento aparece en **Movimientos**.

Salidas por factura:

- Una salida por factura aparece con el tipo **Salida por factura**. No se registra a mano.

Anular un movimiento:

1. En **Movimientos**, abra el movimiento.
2. Presione **Anular**.
3. Escriba el motivo y confirme.

Activar o desactivar un artículo:

1. Presione **Desactivar artículo** o **Activar artículo**.

Excepciones de stock:

1. Revise la sección **Excepciones de stock**.
2. Para resolver una excepción, escriba el **Número de movimiento para resolver excepciones**.

Valor del inventario:

- **Valor total en existencia** muestra el valor del inventario. Solo los administradores ven los costos.

### Reglas que no se pueden romper

- El inventario no permite existencias negativas. Si una salida supera la existencia, el sistema la rechaza con el mensaje: "No hay existencia suficiente."
- Los costos del inventario son visibles solo para administradores.
- Un movimiento anulado queda registrado con su motivo.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Solo un administrador puede crear artículos." | Pida la creación a un administrador. |
| "Solo un administrador puede editar artículos." | Pida el cambio a un administrador. |
| "No hay artículos registrados." | Cree un artículo o revise los filtros. |
| "Sin movimientos." | El artículo no tiene movimientos todavía. |
| "Sin lotes registrados." | El artículo no tiene lotes todavía. |

---

## 12. RFQ

### Qué es

Es la solicitud de cotización que se envía a un suplidor para pedir precios. Un RFQ lista los artículos que se necesitan. El PDF lleva el nombre de quien lo firma. No muestra precios.

Estado de esta sección: el módulo **RFQ** está disponible. Las órdenes de compra (P.O) no están disponibles en esta versión. Este capítulo solo documenta RFQ.

[Captura: pantalla Solicitudes de cotización]

### Quién lo puede usar

Todos los usuarios con sesión iniciada.

### Paso a paso

Crear un RFQ:

1. Entre a **RFQ / P.O** y presione **Nuevo RFQ**.
2. Complete **Título**.
3. Elija **Facturar a** y **Condiciones de pago** si los necesita.
4. En **Elegir suplidor**, elija el suplidor. Si la lista está vacía, no hay suplidores registrados.
5. Busque el artículo con **Buscar producto para agregar** y agréguelo. Si no hay artículos, el sistema muestra: "Busque un producto arriba para agregarlo."
6. Complete **Cantidad** y **Unidad** de cada artículo. Use **Quitar** para quitar un artículo.
7. Complete **Notas** si las necesita.
8. Presione **Crear RFQ**. El sistema muestra: "RFQ creado".

Enviar un RFQ:

1. Descargue el documento con **Descargar PDF**.
2. Envíelo al suplidor por fuera del sistema.
3. Presione **Marcar como enviada**. El sistema muestra: "RFQ marcado como enviado".

Editar un RFQ:

1. Si el RFQ está enviado, presione **Volver a borrador**.
2. Cambie los datos y presione **Guardar cambios**.

Estados del RFQ (en pantalla):

| Estado | Significado |
|---|---|
| Borrador | Puede editarse. |
| Enviada | Ya se marcó como enviada. |
| Convertida | Convertida. |

### Reglas que no se pueden romper

- Un RFQ enviado no se edita. Para editarlo, vuelva a borrador.
- El PDF del RFQ no muestra precios.
- Un RFQ eliminado no se recupera. El sistema pide confirmación: "¿Eliminar este RFQ?"

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Este RFQ ya fue enviado. Vuélvalo a borrador para editarlo." | Presione **Volver a borrador** y luego edite. |
| "Agregue al menos un artículo" | Agregue un artículo antes de guardar. |
| "No hay RFQ todavía." | No hay RFQ creados. Presione **Nuevo RFQ**. |
| "Esta sección no está disponible." | El módulo RFQ está desactivado en el sistema. Avise a un administrador. |
| "No se pudo generar el PDF: ..." | Repita la acción. Si el error continúa, avise a un administrador. |

---

## 13. Plantillas de cotización

### Qué es

Son paquetes de plantillas que sirven de base para crear cotizaciones. Cada paquete define categorías y productos, con cantidades por defecto. Si un paquete está vacío, las cotizaciones creadas desde él empiezan sin ítems.

[Captura: pantalla Paquetes de plantillas]

### Quién lo puede usar

Ver las plantillas: todos los usuarios con sesión iniciada. Crear o editar paquetes: solo administradores. El sistema muestra: "Solo un administrador puede crear o editar paquetes de plantillas."

### Paso a paso

Crear un paquete (administrador):

1. Entre a **Ajustes** y abra **Plantillas de cotización**.
2. Presione **Crear paquete**.
3. En **Nuevo paquete de plantilla**, complete **Nombre del paquete \***. Es obligatorio.
4. Complete **Descripción** si la necesita.
5. Presione **Crear**. El sistema muestra: "Paquete vacío. Las cotizaciones creadas desde él inician sin ítems." si no tiene ítems.
6. Agregue categorías y productos en el editor del paquete.

Usar una plantilla en una cotización:

1. Al crear una cotización, en **2. Plantilla**, elija el paquete.

### Reglas que no se pueden romper

- Solo un administrador crea o edita paquetes.
- Cambiar un paquete no cambia las cotizaciones ya creadas. Las líneas se copian al crear cada cotización.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "Aún no hay paquetes de plantillas." | Avise a un administrador para crear un paquete. |
| "No se pudo crear el paquete de plantilla" | Repita la acción. Si el error continúa, avise a un administrador. |
| "Todavía no hay plantillas. Un administrador puede crearlas en la página de plantillas." | Avise a un administrador. |

---

## 14. Ajustes

### Qué es

Es la página de configuración del sistema. Solo la ven los administradores. Reúne seis áreas:

- Usuarios
- Encabezados PDF
- Plantillas de cotización
- Sello empresarial
- Términos y condiciones
- Secuencia fiscal (NCF)

[Captura: pantalla Ajustes]

### Quién lo puede usar

Solo administradores. Si otro rol abre la página, el sistema muestra: "Solo los administradores pueden ver los ajustes."

### Paso a paso

Usuarios: vea el capítulo 1.

Encabezados PDF:

1. Abra **Encabezados PDF**.
2. Escriba el texto en **Texto de la portada**. La portada es la página 1 de las cotizaciones y facturas en PDF.
3. Para insertar un campo, use **Insertar campo**. Los campos son Cliente, Contacto, Preparado por y Fecha. Se llenan solos al generar el PDF.
4. El texto entre [[ y ]] solo aparece si la cotización tiene nota.

Plantillas de cotización: vea el capítulo 13.

Sello empresarial:

1. Abra **Sello empresarial**.
2. Presione **Subir sello** o **Reemplazar sello**. El archivo debe ser PNG o JPG, de máximo 5 MB. El fondo blanco se vuelve transparente.
3. Marque o desmarque **Imprimir el sello por defecto**. Esa casilla viene marcada en cada documento. Puede cambiarla antes de generar el PDF.

Términos y condiciones:

1. Abra **Términos y condiciones**.
2. Marque **Incluir en las cotizaciones (PDF)** o **Incluir en las facturas (PDF)** si la página debe aparecer.
3. Si las casillas están desmarcadas, los PDF no incluyen la página.

Secuencia fiscal (NCF):

Qué muestra el lote activo:

- **Próximo NCF** (el número siguiente).
- **Desde** y **Hasta** (el rango del lote).
- **Vence el** (la fecha de vencimiento del lote).
- **Números restantes**.
- **Estado** del lote.

Activar un lote nuevo:

1. Presione **Activar secuencia**.
2. Complete **Serie**, **Próximo número** y **Repita el próximo número**.
3. Complete **Desde**, **Hasta** y **Vencimiento del lote**.
4. Guarde.

Avisos del lote:

- Si el lote vence en menos de 30 días, el sistema muestra: "La secuencia vence en menos de 30 días".
- Si quedan menos de 20 números, el sistema muestra: "Quedan menos de 20 números en la secuencia".
- Si no hay lote activo, el sistema muestra: "No hay secuencia fiscal activa".

### Reglas que no se pueden romper

- Solo un administrador cambia el sello, los encabezados, los términos, las plantillas de cotización y la secuencia fiscal.
- Un lote de secuencia fiscal se bloquea al emitir el primer NCF. Después no se puede cambiar.
- El texto de términos de ejemplo debe revisarse con su asesor legal antes de activar la página en los PDF.

### Errores comunes y qué hacer

| Mensaje o situación | Qué hacer |
|---|---|
| "El archivo supera el máximo de 5 MB." | Use un archivo más pequeño. |
| "Solo los administradores pueden cambiar el sello." | Pida el cambio a un administrador. |
| "Solo los administradores pueden editar el encabezado." | Pida el cambio a un administrador. |
| "Solo los administradores pueden editar los términos." | Pida el cambio a un administrador. |
| "Aún no hay un sello cargado." | Suba un sello con **Subir sello**. |
| "No hay secuencia fiscal activa" | Avise a un administrador para activar un lote. |

---

## 15. Preguntas frecuentes y errores comunes

### Preguntas frecuentes

¿Por qué no veo un módulo?
- Su rol no tiene acceso. Pida acceso a un administrador.

¿Puedo borrar una factura con NCF?
- No. Use **Anular**. El NCF se conserva.

¿El recibo es una factura?
- No. El recibo no es un documento fiscal.

¿Por qué no puedo editar una cotización?
- Solo las cotizaciones en **Borrador** se pueden editar. Use **Duplicar** para hacer cambios.

¿Por qué el conduce no muestra precios?
- El conduce documenta la entrega física. No lleva pagos ni montos.

¿Puedo tener existencias negativas en inventario?
- No. Si una salida supera la existencia, el sistema la rechaza con el mensaje: "No hay existencia suficiente."

### Errores comunes

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| "Su sesión expiró. Inicie sesión nuevamente." | La sesión terminó. | Inicie sesión otra vez. |
| "Error al iniciar sesión" | El usuario o la contraseña no son válidos. | Revise los datos. |
| "La cuenta está deshabilitada" | La cuenta está desactivada. | Avise a un administrador. |
| "Permisos insuficientes" | Su rol no puede hacer la acción. | Pida la acción a un administrador. |
| "Esta sección es solo para administradores." | Solo administradores tienen acceso. | Pida acceso a un administrador. |
| "Error al cargar ..." | El sistema no pudo cargar los datos. | Recargue la página. |
| "Error: ..." | Ocurrió un error al guardar. | Repita la acción. Si el error continúa, avise a un administrador. |

### Glosario

| Término | Significado |
|---|---|
| Borrador | Documento que aún puede editarse. |
| Final | Documento bloqueado y listo para enviar. |
| NCF | Número de comprobante fiscal. |
| Conduce | Documento de entrega física. No tiene montos. |
| RFQ | Solicitud de cotización a un suplidor. |
| Recibo | Comprobante de un pago. No es un documento fiscal. |
| Anular | Dejar sin efecto un documento o un movimiento, conservando su registro. |

---
