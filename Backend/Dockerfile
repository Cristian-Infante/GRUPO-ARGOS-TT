
# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj and restore dependencies
COPY ["Backend/TaskManagement.API/TaskManagement.API.csproj", "Backend/TaskManagement.API/"]
COPY ["Backend/TaskManagement.Application/TaskManagement.Application.csproj", "Backend/TaskManagement.Application/"]
COPY ["Backend/TaskManagement.Domain/TaskManagement.Domain.csproj", "Backend/TaskManagement.Domain/"]
COPY ["Backend/TaskManagement.Infrastructure/TaskManagement.Infrastructure.csproj", "Backend/TaskManagement.Infrastructure/"]

RUN dotnet restore "Backend/TaskManagement.API/TaskManagement.API.csproj"

# Copy everything else
COPY . .

# Build and publish
WORKDIR "/src/Backend/TaskManagement.API"
RUN dotnet publish -c Release -o /app/publish

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TaskManagement.API.dll"]
