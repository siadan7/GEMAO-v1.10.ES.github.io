# GEMAO · Gestión de Mantenimiento por Ordenador

### El mantenimiento, los repuestos y la documentación, en una misma aplicación HTML.

**GEMAO** reúne las herramientas habituales de un departamento de mantenimiento en una aplicación que se utiliza desde el navegador. Permite organizar máquinas, registrar intervenciones, planificar trabajos, controlar existencias y conservar documentación sin desplegar un servidor de base de datos.

Su principal ventaja es la sencillez: **un archivo HTML para la aplicación, un TXT para respaldar los registros y una carpeta para conservar los documentos originales**.

> Este README describe la versión **`index-documentos-varios.html`**, que incorpora repuestos compatibles con varias máquinas, filtros de partes por año, filtros visualmente alineados, miniaturas de texto y documentos sin vinculación a fichas.

[**Abrir el archivo de la aplicación**](index.html)

---

## ¿Por qué utilizar GEMAO?

### Una herramienta práctica, sin una infraestructura compleja

La aplicación se puede abrir como archivo HTML en un navegador compatible. Para el uso local no es necesario instalar un servidor, configurar una base de datos SQL ni compilar un proyecto.

### Información relacionada, no listados aislados

Máquinas, operarios, proveedores, partes, recambios y documentos se relacionan entre sí. Esto facilita consultar el histórico de un equipo, localizar su documentación y conocer los materiales utilizados en una intervención.

### Datos bajo tu control

Los registros se guardan localmente en el navegador y pueden exportarse a un TXT general. En navegadores compatibles también puedes conectar un archivo y una carpeta del PC para guardar copias fuera del almacenamiento del navegador.

### Menos duplicidades

Un repuesto puede estar asociado a varias máquinas **manteniendo una única referencia y un único stock**. Una misma empresa puede servir como proveedor, fabricante y empresa de operarios, sin crear fichas independientes para cada uso.

### Una interfaz pensada para el trabajo diario

Incluye búsquedas, filtros combinables, vista de lista y tablero para los partes, calendario y paneles de resumen. Los filtros principales se adaptan a distintos tamaños de pantalla, y dispone de tema claro y oscuro y selector de idioma español, catalán e inglés. Algunos textos específicos pueden permanecer en español.

---

## Funciones principales

| Área | Qué permite hacer | Ventaja práctica |
| --- | --- | --- |
| **Panel de control** | Consultar resúmenes, trabajos pendientes, revisiones y alertas de stock. | Identificar rápidamente qué necesita atención. |
| **Maquinaria** | Registrar equipos, códigos, ubicación, fabricante, modelo, estado y datos de mantenimiento. | Mantener una ficha de referencia para cada máquina. |
| **Partes de trabajo** | Registrar intervenciones, operarios, horas, materiales, costes, observaciones y firmas dibujadas. | Conservar el histórico de los trabajos realizados. |
| **Mantenimiento programado** | Crear planes periódicos, consultar previsiones y registrar realizaciones. | Organizar tareas recurrentes y revisar atrasos. |
| **Calendario** | Consultar trabajos, revisiones y planificación periódica. | Visualizar la carga de mantenimiento por fechas. |
| **Inventario** | Gestionar recambios, existencias, mínimos, ubicación, precio y proveedor. | Detectar necesidades de reposición y controlar consumos. |
| **Proveedores y operarios** | Mantener contactos, empresas y personal interno o externo. | Encontrar los datos necesarios para cada intervención. |
| **Entradas de compras** | Registrar material recibido, cantidades y precios, con confirmación antes de sumar stock. | Diferenciar una recepción real de una simple solicitud de pedido. |
| **Documentación** | Guardar y localizar manuales, planos, certificados, imágenes y otros archivos. | Tener la información técnica accesible desde la aplicación. |
| **Control del agua** | Registrar controles, analíticas, actuaciones e incidencias. | Organizar el seguimiento y sus evidencias. |
| **Cámaras y neveras** | Registrar equipos, temperaturas, gráficas e incidencias. | Consultar el histórico del control de frío. |
| **Indicadores** | Consultar MTBF, MTTR, disponibilidad y costes calculados con los datos registrados. | Apoyar el análisis del mantenimiento. |
| **Importación y exportación** | Importar catálogos e históricos compatibles y generar TXT, CSV e informes. | Facilitar migraciones, copias y consultas externas. |

## Mejoras destacadas

### Buscar partes por año y combinar criterios

En **Partes de trabajo**, el selector **«Año del parte»** utiliza la fecha de la intervención. Puede combinarse con operario, máquina, estado, tipo de trabajo, texto y condición de firma.

Por ejemplo:

> **2025 → Ana → Compresor → Finalizado**
>
> Muestra únicamente los partes que cumplen todos esos criterios.

El filtro funciona en **Lista** y **Tablero**. La opción **«Todos los años»** permite consultar el histórico completo y **«Limpiar filtros»** elimina las restricciones de búsqueda.

### Un recambio para varias máquinas

En la ficha del repuesto puedes marcar todas las máquinas que lo utilizan y buscar equipos por código o nombre.

- No es necesario duplicar la referencia.
- El recambio aparece al filtrar por cualquiera de sus máquinas asociadas.
- Las asociaciones se conservan en el TXT general.
- Las existencias siguen siendo compartidas.

**Ejemplo:** diez filtros compatibles con tres máquinas siguen siendo diez filtros en almacén, no treinta. Esta función expresa compatibilidad; no reparte cantidades entre máquinas.

### Documentos vinculados y documentos varios

Puedes organizar los archivos de dos formas:

- **Vinculados a una máquina, proveedor o recambio.**
- **Documentos varios**, sin asociarlos a ninguna ficha.

Para esta segunda opción:

1. Abre **Documentación → Subir archivos**.
2. En **«Asignar a»**, selecciona **«Documentos varios · sin vincular»**.
3. Añade una categoría y notas si lo necesitas.
4. Selecciona los archivos y guarda.

Para encontrarlos después, selecciona **«Documentos varios»** en **«Grupo de documentos»**. También puedes utilizar la búsqueda por nombre o notas y el filtro de categoría.

Con una carpeta conectada, los documentos varios se copian en:

```text
GEMAO_documentos/
└── Documentos/
    └── archivos generales
```

No es necesario crear una máquina o un proveedor ficticio para archivarlos.

### Miniaturas útiles sin un lector de PDF adicional

- **Imágenes:** vista en miniatura.
- **Texto plano, como TXT:** vista de las primeras líneas, cargada al acercarse a la zona visible.
- **PDF y Word:** icono y opciones para abrir o descargar, sin generar miniaturas de sus páginas.

Si un archivo no está disponible o no puede previsualizarse, se mantiene su icono. El límite de carga indicado por la aplicación es de **25 MB por archivo**.

### Reposición y recepción de material

El inventario avisa cuando un artículo llega al mínimo o se agota y permite preparar solicitudes de reposición. Para los recambios agotados, puede preparar un correo agrupado por proveedor con cantidades propuestas que se pueden revisar.

**El correo no se envía automáticamente:** se abre el cliente de correo configurado mediante `mailto`. El contenido utiliza texto, no una tabla HTML con formato garantizado.

Cuando llega el material, **Entradas de compras** permite registrar la recepción y sumar las cantidades al stock tras la confirmación. Preparar un pedido no equivale a recibirlo.

---

## Puesta en marcha

1. **Guarda el HTML** en una carpeta estable de tu equipo.
2. Ábrelo preferiblemente con **Chrome o Edge de escritorio**, especialmente si quieres conectar archivos y carpetas.
3. Configura el perfil del responsable, la empresa y la planta.
4. Añade las máquinas, proveedores, operarios y recambios que necesites.
5. Si ya tienes datos de GEMAO, importa o conecta tu **TXT general** después de hacer una copia de seguridad.
6. Conecta la carpeta que contiene —o contendrá— **`GEMAO_documentos`**.
7. Empieza a registrar trabajos y descarga una copia actualizada del TXT periódicamente.

También puedes comenzar únicamente con **Documentos varios**, sin dar de alta equipos ni empresas.

### Requisitos y compatibilidad

- Navegador moderno con JavaScript y almacenamiento local habilitados.
- Permisos de acceso para guardar en archivos y carpetas del PC.
- Espacio disponible para los documentos y datos locales.
- Cliente de correo configurado si deseas utilizar la preparación de pedidos por email.

La conexión directa a archivos y carpetas depende del navegador y sus permisos. Si no está disponible, utiliza las opciones de importación y descarga. La gestión local no requiere un servidor remoto; abrir webs, enviar correos y determinadas funciones auxiliares pueden necesitar conexión.

La instalación como aplicación web depende del entorno de publicación y del navegador. **Abrir el HTML local no equivale a instalar una PWA**; el despliegue web completo puede requerir archivos adicionales, como `sw.js`.

---

## Cómo se guardan los datos

| Elemento | Qué contiene |
| --- | --- |
| **Archivo HTML** | La aplicación: interfaz, estilos y lógica. No sustituye a la copia de tus datos. |
| **Almacenamiento del navegador** | Registros de trabajo y archivos guardados localmente. |
| **TXT general** | Datos estructurados, relaciones, históricos e índice de documentos con sus rutas. |
| **Carpeta documental** | Copias de los archivos originales que se hayan guardado correctamente en el PC. |
| **Copia de frío con imágenes** | Respaldo específico del módulo de frío y sus imágenes; no sustituye al TXT general. |

> **Importante: el TXT general no contiene los archivos adjuntos.** Para conservar la documentación necesitas guardar también sus originales o la carpeta documental. Los archivos guardados solo en el navegador no deben considerarse una copia externa.

## Copias de seguridad y actualizaciones

Antes de actualizar la aplicación, cambiar de equipo o borrar datos del navegador:

- [ ] Descarga un **TXT general actualizado**.
- [ ] Conserva una copia de **`GEMAO_documentos`** y de los originales que no estén copiados allí.
- [ ] Si utilizas imágenes del módulo de frío, conserva también su copia específica.
- [ ] Guarda el HTML anterior hasta comprobar que la nueva versión funciona con tus datos.
- [ ] Comprueba que puedes restaurar los registros y abrir los documentos.

Cambiar de navegador, perfil, ruta u origen puede hacer que la aplicación aparezca vacía: los datos locales no se trasladan automáticamente. Recupera el TXT y vuelve a conectar la carpeta documental cuando sea necesario.

**No guardes el mismo TXT simultáneamente desde varias pestañas o versiones.** Las versiones antiguas pueden desconocer campos y relaciones añadidos en las nuevas.

## Alcance y uso responsable

GEMAO es una herramienta de organización y seguimiento local. Conviene tener presentes sus límites:

- No proporciona sincronización multiusuario automática entre dispositivos.
- No sustituye a un ERP, a un programa contable ni a un sistema de facturación.
- Las firmas dibujadas no equivalen a una firma electrónica cualificada.
- Los históricos y fechas dependen de los datos introducidos y del reloj del equipo; no constituyen un registro inviolable.
- Los módulos de agua y frío ayudan a documentar controles, pero no certifican por sí solos el cumplimiento normativo ni realizan comunicaciones automáticas a las autoridades.
- El almacenamiento local no sustituye a una política de copias, control de acceso y protección del equipo.

---

## En pocas palabras

**GEMAO permite pasar de notas y archivos dispersos a una gestión de mantenimiento relacionada y consultable, sin desplegar una infraestructura compleja.**

Su valor está en reunir el trabajo diario, las máquinas, el almacén, los proveedores y la documentación en una herramienta práctica, con exportación de datos y copias bajo control del usuario.
