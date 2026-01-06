# Etapa 1: Build (Compilación)
# Usamos la imagen del SDK de .NET 8.0 para compilar
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copiar los archivos .csproj y restaurar dependencias
# Esto se hace primero para aprovechar la caché de Docker
COPY ["CoursePlatform.API/CoursePlatform.API.csproj", "CoursePlatform.API/"]
COPY ["CoursePlatform.Application/CoursePlatform.Application.csproj", "CoursePlatform.Application/"]
COPY ["CoursePlatform.Domain/CoursePlatform.Domain.csproj", "CoursePlatform.Domain/"]
COPY ["CoursePlatform.Infrastructure/CoursePlatform.Infrastructure.csproj", "CoursePlatform.Infrastructure/"]
RUN dotnet restore "CoursePlatform.API/CoursePlatform.API.csproj"

# Copiar todo el código fuente y compilar
COPY . .
WORKDIR "/src/CoursePlatform.API"
RUN dotnet build "CoursePlatform.API.csproj" -c Release -o /app/build

# Publicar la aplicación (crear archivos listos para producción)
RUN dotnet publish "CoursePlatform.API.csproj" -c Release -o /app/publish

# Etapa 2: Runtime (Ejecución)
# Usamos una imagen más ligera solo con el runtime de .NET
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 8080

# Copiar los archivos publicados desde la etapa de build
COPY --from=build /app/publish .

# Comando para ejecutar la aplicación
ENTRYPOINT ["dotnet", "CoursePlatform.API.dll"]