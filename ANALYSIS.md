# Análisis Técnico

### 1. Estrategia de Caché
Se seleccionó `IMemoryCache` para almacenar las categorías debido a su bajo volumen de datos y alta frecuencia de lectura. Esto reduce la latencia y la carga sobre la base de datos SQL Server.

En un entorno productivo donde las categorías cambien, la invalidación del caché se gestionaría mediante la eliminación explícita de la entrada en el caché (`_cache.Remove()`) dentro de los métodos de modificación (`Create`, `Update`, `Delete`) del servicio de categorías. Adicionalmente, se configuraría un tiempo de expiración (TTL) absoluto como medida de seguridad para garantizar la eventual consistencia de los datos.

### 2. Solución de Concurrencia
Para garantizar la integridad de los datos ante ediciones simultáneas, se implementó un mecanismo de concurrencia optimista. Se añadió una propiedad `RowVersion` de tipo `byte[]` decorada con `[Timestamp]` en la entidad `Task`.

A nivel técnico, Entity Framework Core incluye este token en la cláusula `WHERE` de las sentencias `UPDATE`. Si el valor almacenado en la base de datos difiere del valor suministrado por el cliente, se determina que el registro ha sido modificado por otra transacción y se lanza una excepción `DbUpdateConcurrencyException`. El sistema captura esta excepción y retorna un código de estado HTTP 409 (Conflict), permitiendo al cliente reaccionar adecuadamente.

### 3. Background Service y Escalabilidad
En un escenario de escalado horizontal con tres servidores, la implementación actual basada en `BackgroundService` se ejecutaría independientemente en cada nodo, resultando en procesamientos duplicados y envíos múltiples de notificaciones para una misma tarea.

Para solucionar este problema se requeriría un mecanismo de coordinación distribuida. Las soluciones viables incluyen:
1. **Bloqueo Distribuido:** Utilizar un servicio como Redis para adquirir un "lock" antes de ejecutar la tarea. Solo la instancia que obtiene el bloqueo procesa las alertas.
2. **Programador Externo:** Delegar la ejecución a frameworks especializados como Hangfire o Quartz.NET configurados con una base de datos centralizada para gestionar el estado de los trabajos y garantizar una única ejecución.
