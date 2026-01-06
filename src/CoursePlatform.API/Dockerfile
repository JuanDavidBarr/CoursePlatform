# Etapa 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copiar archivos de proyecto y restaurar dependencias
COPY ["CoursePlatform.API/CoursePlatform.API.csproj", "CoursePlatform.API/"]
COPY ["CoursePlatform.Application/CoursePlatform.Application.csproj", "CoursePlatform.Application/"]
COPY ["CoursePlatform.Domain/CoursePlatform.Domain.csproj", "CoursePlatform.Domain/"]
COPY ["CoursePlatform.Infrastructure/CoursePlatform.Infrastructure.csproj", "CoursePlatform.Infrastructure/"]

RUN dotnet restore "CoursePlatform.API/CoursePlatform.API.csproj"

# Copiar todo el código fuente
COPY . .

# Compilar el proyecto
WORKDIR "/src/CoursePlatform.API"
RUN dotnet build "CoursePlatform.API.csproj" -c Release -o /app/build

# Etapa 2: Publish
FROM build AS publish
RUN dotnet publish "CoursePlatform.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Etapa 3: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 80
EXPOSE 443

COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "CoursePlatform.API.dll"]