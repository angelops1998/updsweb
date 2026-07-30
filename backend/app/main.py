"""API REST del sistema de ventas — Ice Ice Baby Computer.

Backend del trabajo práctico de desarrollo full stack.
Stack: FastAPI + SQLAlchemy + PostgreSQL, servido con Uvicorn.

Consume la base `tienda_informatica` y le da servicio al front-end hecho
en Angular, que espera la API en http://localhost:8080.
"""
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .routers import categorias, clientes, productos, proveedores, usuarios, ventas

app = FastAPI(
    title="API Ice Ice Baby Computer",
    description=(
        "Backend para el sistema de ventas de un local de informática "
        "(computadoras, componentes e insumos). "
        "Base de datos: `tienda_informatica` en PostgreSQL."
    ),
    version="2.0.0",
)

# CORS abierto para que el front-end (que corre en otro puerto, normalmente
# el 4200 de Angular) pueda consumir la API durante el desarrollo.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# El interceptor de errores del front lee `error.message`, mientras que
# FastAPI por defecto devuelve `detail`. Se responden las dos claves para
# que los mensajes (por ejemplo "stock insuficiente") lleguen al toast.
@app.exception_handler(HTTPException)
def error_http(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"message": exc.detail, "detail": exc.detail},
        headers=getattr(exc, "headers", None),
    )


@app.exception_handler(RequestValidationError)
def error_validacion(request: Request, exc: RequestValidationError):
    errores = exc.errors()
    primero = errores[0] if errores else {}
    campo = ".".join(str(p) for p in primero.get("loc", []) if p != "body")
    mensaje = primero.get("msg", "Datos inválidos")
    return JSONResponse(
        status_code=422,
        content={
            "message": f"{campo}: {mensaje}" if campo else mensaje,
            "detail": errores,
        },
    )


app.include_router(usuarios.auth)
app.include_router(categorias.router)
app.include_router(proveedores.router)
app.include_router(productos.router)
app.include_router(clientes.router)
app.include_router(usuarios.router)
app.include_router(ventas.router)


@app.get("/", tags=["info"])
def raiz():
    return {
        "api": "Ice Ice Baby Computer",
        "documentacion": "/docs",
        "recursos": [
            "/login",
            "/categorias",
            "/proveedores",
            "/productos",
            "/clientes",
            "/usuarios",
            "/ventas",
        ],
    }
