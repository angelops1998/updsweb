"""Modelos SQLAlchemy que mapean las tablas de tienda_informatica.sql.

Las tablas ya existen en la base (las crea el script SQL); estos modelos
solo las describen para poder consultarlas desde Python.

Cada modelo expone además una propiedad `id` que devuelve su clave primaria.
Eso permite que la API responda con `id` (que es lo que espera el front-end)
sin renombrar las columnas de la base, donde se llaman `id_producto`,
`id_categoria`, etc.
"""
from datetime import datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import Computed, DateTime, ForeignKey, Identity, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Categoria(Base):
    __tablename__ = "categoria"

    id_categoria: Mapped[int] = mapped_column(Identity(always=True), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(60), unique=True)
    slug: Mapped[str] = mapped_column(String(60), unique=True)
    ficha_tecnica_tipo: Mapped[str | None] = mapped_column(String(60))

    productos: Mapped[list["Producto"]] = relationship(back_populates="categoria")

    @property
    def id(self) -> int:
        return self.id_categoria


class Proveedor(Base):
    __tablename__ = "proveedor"

    id_proveedor: Mapped[int] = mapped_column(Identity(always=True), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100))
    telefono: Mapped[str | None] = mapped_column(String(20))
    email: Mapped[str | None] = mapped_column(String(100))
    direccion: Mapped[str | None] = mapped_column(String(150))

    productos: Mapped[list["Producto"]] = relationship(back_populates="proveedor")

    @property
    def id(self) -> int:
        return self.id_proveedor


class Producto(Base):
    __tablename__ = "producto"

    id_producto: Mapped[int] = mapped_column(Identity(always=True), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(150))
    descripcion: Mapped[str | None] = mapped_column(Text)
    precio: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    stock: Mapped[int] = mapped_column(default=0)
    imagen_url: Mapped[str | None] = mapped_column(String(255))
    id_categoria: Mapped[int] = mapped_column(ForeignKey("categoria.id_categoria"))
    id_proveedor: Mapped[int | None] = mapped_column(ForeignKey("proveedor.id_proveedor"))
    # Especificaciones variables según el rubro (núcleos, VRAM, socket...).
    ficha_tecnica: Mapped[dict[str, Any] | None] = mapped_column(JSONB)
    oferta: Mapped[bool] = mapped_column(default=False)
    nuevo: Mapped[bool] = mapped_column(default=False)

    categoria: Mapped["Categoria"] = relationship(back_populates="productos")
    proveedor: Mapped["Proveedor | None"] = relationship(back_populates="productos")

    @property
    def id(self) -> int:
        return self.id_producto


class Cliente(Base):
    __tablename__ = "cliente"

    id_cliente: Mapped[int] = mapped_column(Identity(always=True), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(50))
    apellido: Mapped[str] = mapped_column(String(50))
    dni: Mapped[str | None] = mapped_column(String(15))
    email: Mapped[str | None] = mapped_column(String(100), unique=True)
    telefono: Mapped[str | None] = mapped_column(String(20))
    direccion: Mapped[str | None] = mapped_column(String(150))

    ventas: Mapped[list["Venta"]] = relationship(back_populates="cliente")

    @property
    def id(self) -> int:
        return self.id_cliente


class Usuario(Base):
    __tablename__ = "usuario"

    id_usuario: Mapped[int] = mapped_column(Identity(always=True), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(100), unique=True)
    clave: Mapped[str] = mapped_column(String(100))
    rol: Mapped[str] = mapped_column(String(20))

    ventas: Mapped[list["Venta"]] = relationship(back_populates="usuario")

    @property
    def id(self) -> int:
        return self.id_usuario


class Venta(Base):
    __tablename__ = "venta"

    id_venta: Mapped[int] = mapped_column(Identity(always=True), primary_key=True)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    id_cliente: Mapped[int] = mapped_column(ForeignKey("cliente.id_cliente"))
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuario.id_usuario"))
    total: Mapped[Decimal] = mapped_column(Numeric(12, 2))

    cliente: Mapped["Cliente"] = relationship(back_populates="ventas")
    usuario: Mapped["Usuario"] = relationship(back_populates="ventas")
    detalles: Mapped[list["DetalleVenta"]] = relationship(
        back_populates="venta", cascade="all, delete-orphan"
    )

    @property
    def id(self) -> int:
        return self.id_venta

    @property
    def items(self) -> list["DetalleVenta"]:
        """El front-end llama `items` a los renglones de la venta."""
        return self.detalles


class DetalleVenta(Base):
    __tablename__ = "detalle_venta"

    id_detalle: Mapped[int] = mapped_column(Identity(always=True), primary_key=True)
    id_venta: Mapped[int] = mapped_column(ForeignKey("venta.id_venta", ondelete="CASCADE"))
    id_producto: Mapped[int] = mapped_column(ForeignKey("producto.id_producto"))
    cantidad: Mapped[int]
    precio_unitario: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    # Columna generada: la calcula PostgreSQL, nunca se inserta desde acá.
    subtotal: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), Computed("cantidad * precio_unitario")
    )

    venta: Mapped["Venta"] = relationship(back_populates="detalles")
    producto: Mapped["Producto"] = relationship()

    @property
    def id(self) -> int:
        return self.id_detalle
