"""Esquemas Pydantic: definen qué entra y qué sale de cada endpoint.

La base de datos usa nombres con guión bajo (`imagen_url`, `precio_unitario`)
y el front-end en Angular usa camelCase (`imagenUrl`, `precioUnitario`).
En vez de renombrar nada, se declara un `alias_generator`: los campos se
escriben en snake_case (así coinciden con las columnas y con los modelos de
SQLAlchemy) y Pydantic los traduce a camelCase al generar el JSON.
Con `populate_by_name=True` la API acepta las dos formas al recibir datos.
"""
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

# Configuración compartida por todos los esquemas.
CAMEL = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


class Esquema(BaseModel):
    model_config = CAMEL


# ---------- Categoría ----------
class CategoriaCreate(Esquema):
    nombre: str = Field(min_length=1, max_length=60)
    slug: str | None = Field(default=None, max_length=60)


class CategoriaRef(Esquema):
    """Versión corta que viaja dentro de cada producto."""

    id: int
    nombre: str
    slug: str


class CategoriaOut(CategoriaRef):
    # El front la usa para saber qué campos mostrar en la ficha técnica.
    ficha_tecnica_tipo: str | None = Field(default=None, serialization_alias="fichaTecnica")


# ---------- Proveedor ----------
class ProveedorCreate(Esquema):
    nombre: str = Field(min_length=1, max_length=100)
    telefono: str | None = None
    email: str | None = None
    direccion: str | None = None


class ProveedorRef(Esquema):
    id: int
    nombre: str


class ProveedorOut(ProveedorRef):
    telefono: str | None = None
    email: str | None = None
    direccion: str | None = None


# ---------- Producto ----------
class ProductoCreate(Esquema):
    nombre: str = Field(min_length=1, max_length=150)
    descripcion: str | None = None
    precio: float = Field(gt=0)
    stock: int = Field(ge=0, default=0)
    imagen_url: str | None = None
    ficha_tecnica: dict[str, Any] | None = None
    oferta: bool = False
    nuevo: bool = False
    # El formulario del admin manda la categoría y el proveedor como objetos
    # completos; también se acepta el id suelto.
    categoria: CategoriaRef | None = None
    proveedor: ProveedorRef | None = None
    id_categoria: int | None = None
    id_proveedor: int | None = None

    def categoria_id(self) -> int | None:
        return self.categoria.id if self.categoria else self.id_categoria

    def proveedor_id(self) -> int | None:
        return self.proveedor.id if self.proveedor else self.id_proveedor


class ProductoUpdate(Esquema):
    """Todos los campos opcionales: se actualiza solo lo que se envía."""

    nombre: str | None = None
    descripcion: str | None = None
    precio: float | None = Field(gt=0, default=None)
    stock: int | None = Field(ge=0, default=None)
    imagen_url: str | None = None
    ficha_tecnica: dict[str, Any] | None = None
    oferta: bool | None = None
    nuevo: bool | None = None
    categoria: CategoriaRef | None = None
    proveedor: ProveedorRef | None = None
    id_categoria: int | None = None
    id_proveedor: int | None = None

    def categoria_id(self) -> int | None:
        return self.categoria.id if self.categoria else self.id_categoria

    def proveedor_id(self) -> int | None:
        return self.proveedor.id if self.proveedor else self.id_proveedor


class ProductoOut(Esquema):
    id: int
    nombre: str
    descripcion: str | None
    precio: float
    stock: int
    imagen_url: str | None
    ficha_tecnica: dict[str, Any] | None
    oferta: bool
    nuevo: bool
    categoria: CategoriaRef
    proveedor: ProveedorRef | None


# ---------- Cliente ----------
class ClienteCreate(Esquema):
    nombre: str = Field(min_length=1, max_length=50)
    apellido: str = Field(min_length=1, max_length=50)
    dni: str | None = None
    email: str | None = None
    telefono: str | None = None
    direccion: str | None = None


class ClienteRef(Esquema):
    id: int
    nombre: str
    apellido: str


class ClienteOut(ClienteRef):
    dni: str | None = None
    email: str | None = None
    telefono: str | None = None
    direccion: str | None = None


# ---------- Usuario ----------
class UsuarioCreate(Esquema):
    nombre: str = Field(min_length=1, max_length=80)
    email: str = Field(min_length=3, max_length=100)
    # El formulario del admin lo llama `password`; en la base la columna es `clave`.
    password: str = Field(min_length=4, max_length=100)
    rol: str = Field(pattern="^(ADMIN|VENDEDOR)$")


class UsuarioOut(Esquema):
    """Nunca devuelve la clave."""

    id: int
    nombre: str
    email: str
    rol: str


class LoginRequest(Esquema):
    email: str
    password: str


class LoginResponse(Esquema):
    """Formato que espera `AuthService.storeSession()` en el front."""

    usuario: UsuarioOut
    token: str


# ---------- Venta ----------
class ItemVentaIn(Esquema):
    id_producto: int
    cantidad: int = Field(gt=0)


class VentaCreate(Esquema):
    id_cliente: int
    id_usuario: int
    items: list[ItemVentaIn] = Field(min_length=1)


class ProductoRef(Esquema):
    id: int
    nombre: str
    precio: float


class ItemVentaOut(Esquema):
    producto: ProductoRef
    cantidad: int
    precio_unitario: float
    subtotal: float


class VentaOut(Esquema):
    id: int
    fecha: datetime
    total: float
    cliente: ClienteRef
    usuario: UsuarioOut
    # En la base la relación se llama `detalles`; el front espera `items`.
    items: list[ItemVentaOut]
