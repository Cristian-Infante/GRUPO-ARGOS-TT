# Sistema de Gestión de Tareas

Este proyecto implementa una solución full-stack para la gestión concurrente de tareas, desarrollada con .NET 8 (Backend) y Angular 18 (Frontend).

## Descripción

El sistema aborda problemas críticos de negocio como:
- Gestión eficiente de catálogos mediante caché en memoria.
- Control de concurrencia optimista para evitar la sobrescritura de datos entre usuarios.
- Procesamiento en segundo plano para alertas de tareas vencidas.

Para un detalle técnico de las decisiones de arquitectura, consultar el archivo [ANALYSIS.md](./ANALYSIS.md).

## Requisitos Previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Recomendado)
- .NET SDK 8.0 (Para ejecución local)
- Node.js 20+ (Para ejecución local)
- SQL Server 2022 (Para ejecución local sin Docker)

## Ejecución con Docker (Recomendado)

La aplicación está completamente dockerizada para facilitar su despliegue y pruebas.

1. Abrir una terminal en la raíz del proyecto.
2. Ejecutar el siguiente comando:

```bash
docker-compose up --build
```

### URLs de Acceso

- **Frontend:** [http://localhost:4200](http://localhost:4200)
- **Backend (Swagger):** [http://localhost:5032/swagger](http://localhost:5032/swagger)

## Ejecución Local (Desarrollo)

Si se desea ejecutar los componentes individualmente:

### Base de Datos
Asegúrese de tener una instancia de SQL Server ejecutándose localmente y actualice la cadena de conexión en `Backend/TaskManagement.API/appsettings.Development.json`.

### Backend
```bash
cd Backend
dotnet restore
dotnet run --project TaskManagement.API
```

### Frontend
```bash
cd Frontend
npm install
npm start
```

## Pruebas Unitarias

El proyecto incluye un conjunto de pruebas unitarias para validar la lógica de negocio (ej. validaciones de creación de tareas).

### Ejecución con Docker

```bash
docker-compose run --rm backend-tests
```

### Ejecución Local

```bash
cd Backend
dotnet test TaskManagement.UnitTests
```

## Estructura del Proyecto

- **Backend/**: Solución .NET con arquitectura limpia (Clean Architecture).
  - `TaskManagement.Domain`: Entidades y reglas de negocio.
  - `TaskManagement.Application`: Casos de uso, DTOs y validaciones.
  - `TaskManagement.Infrastructure`: Acceso a datos, repositorios y servicios externos.
  - `TaskManagement.API`: Controladores y configuración de servicios.
- **Frontend/**: Aplicación Angular moderna (Standalone Components).
- **docker-compose.yml**: Orquestación de servicios.
