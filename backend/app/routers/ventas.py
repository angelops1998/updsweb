from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/ventas", tags=["ventas"])


def _consulta_completa():
    """Trae la venta con cliente, usuario y renglones en una sola consulta."""
    return select(models.Venta).options(
        selectinload(models.Venta.cliente),
        selectinload(models.Venta.usuario),
        selectinload(models.Venta.detalles).selectinload(models.DetalleVenta.producto),
    )


@router.get("", response_model=list[schemas.VentaOut])
def listar(db: Session = Depends(get_db)):
    return db.scalars(_consulta_completa().order_by(models.Venta.id_venta.desc())).all()


@router.get("/{id_venta}", response_model=schemas.VentaOut)
def obtener(id_venta: int, db: Session = Depends(get_db)):
    venta = db.scalar(_consulta_completa().where(models.Venta.id_venta == id_venta))
    if not venta:
        raise HTTPException(404, "Venta no encontrada")
    return venta


@router.post("", response_model=schemas.VentaOut, status_code=201)
def crear(datos: schemas.VentaCreate, db: Session = Depends(get_db)):
    """Registra una venta completa.

    El front solo manda cliente, usuario y los productos con cantidades;
    el precio se toma de la base (no del cliente), se controla el stock,
    se descuenta, y el total se calcula acá. Todo en una transacción:
    si algo falla no queda nada a medias.
    """
    if not db.get(models.Cliente, datos.id_cliente):
        raise HTTPException(404, "El cliente indicado no existe")
    if not db.get(models.Usuario, datos.id_usuario):
        raise HTTPException(404, "El usuario indicado no existe")

    venta = models.Venta(
        id_cliente=datos.id_cliente, id_usuario=datos.id_usuario, total=Decimal(0)
    )
    total = Decimal(0)
    for item in datos.items:
        producto = db.get(models.Producto, item.id_producto)
        if not producto:
            raise HTTPException(404, f"No existe el producto {item.id_producto}")
        if producto.stock < item.cantidad:
            raise HTTPException(
                409,
                f"Stock insuficiente de '{producto.nombre}': "
                f"hay {producto.stock}, se pidieron {item.cantidad}",
            )
        producto.stock -= item.cantidad
        total += producto.precio * item.cantidad
        venta.detalles.append(
            models.DetalleVenta(
                id_producto=item.id_producto,
                cantidad=item.cantidad,
                precio_unitario=producto.precio,
            )
        )

    venta.total = total
    db.add(venta)
    db.commit()
    return db.scalar(_consulta_completa().where(models.Venta.id_venta == venta.id_venta))


@router.delete("/{id_venta}", status_code=204)
def eliminar(id_venta: int, db: Session = Depends(get_db)):
    """Elimina la venta y sus renglones (cascada). No repone stock."""
    venta = db.get(models.Venta, id_venta)
    if not venta:
        raise HTTPException(404, "Venta no encontrada")
    db.delete(venta)
    db.commit()
