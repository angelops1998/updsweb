from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/productos", tags=["productos"])

# Agrupaciones que usa el menú del front: una entrada del menú puede abarcar
# varias categorías de la base.
GRUPOS_CATEGORIAS = {
    "perifericos": ["perifericos"],
    "periferico": ["perifericos"],
    "tarjetas-graficas": ["tarjeta_grafica_gpu"],
    "procesadores": ["procesador_cpu"],
    "refrigeracion-fuentes-gabinetes": [
        "refrigeracion",
        "fuente_alimentacion_psu",
        "gabinete_case",
    ],
    "placas-madre-memorias": ["placa_madre", "memoria_ram"],
}


def _con_relaciones():
    return select(models.Producto).options(
        selectinload(models.Producto.categoria),
        selectinload(models.Producto.proveedor),
    )


@router.get("", response_model=list[schemas.ProductoOut])
def listar(
    categoria: str | None = None,
    q: str | None = None,
    orden: str | None = None,
    db: Session = Depends(get_db),
):
    """Lista productos del catálogo.

    Filtros opcionales que manda el front:
      - `categoria`: slug de la categoría (por ejemplo `procesador_cpu`) o un
        grupo del menú (`placas-madre-memorias`). También acepta el id numérico.
      - `q`: texto a buscar en nombre y descripción.
      - `orden`: precio-asc | precio-desc | nombre-asc | nombre-desc | nuevos.
    """
    consulta = _con_relaciones()

    if categoria:
        if categoria.isdigit():
            consulta = consulta.where(models.Producto.id_categoria == int(categoria))
        else:
            slugs = GRUPOS_CATEGORIAS.get(categoria, [categoria])
            consulta = consulta.join(models.Producto.categoria).where(
                models.Categoria.slug.in_(slugs)
            )

    if q:
        patron = f"%{q}%"
        consulta = consulta.where(
            models.Producto.nombre.ilike(patron) | models.Producto.descripcion.ilike(patron)
        )

    ordenamientos = {
        "precio-asc": models.Producto.precio.asc(),
        "precio-desc": models.Producto.precio.desc(),
        "nombre-asc": models.Producto.nombre.asc(),
        "nombre-desc": models.Producto.nombre.desc(),
        "nuevos": models.Producto.nuevo.desc(),
    }
    consulta = consulta.order_by(ordenamientos.get(orden, models.Producto.id_producto.asc()))

    return db.scalars(consulta).all()


@router.get("/{id_producto}", response_model=schemas.ProductoOut)
def obtener(id_producto: int, db: Session = Depends(get_db)):
    producto = db.scalar(_con_relaciones().where(models.Producto.id_producto == id_producto))
    if not producto:
        raise HTTPException(404, "Producto no encontrado")
    return producto


@router.post("", response_model=schemas.ProductoOut, status_code=201)
def crear(datos: schemas.ProductoCreate, db: Session = Depends(get_db)):
    id_categoria = datos.categoria_id()
    if id_categoria is None:
        raise HTTPException(422, "Falta indicar la categoría del producto")
    if not db.get(models.Categoria, id_categoria):
        raise HTTPException(404, "La categoría indicada no existe")

    id_proveedor = datos.proveedor_id()
    if id_proveedor is not None and not db.get(models.Proveedor, id_proveedor):
        raise HTTPException(404, "El proveedor indicado no existe")

    producto = models.Producto(
        nombre=datos.nombre,
        descripcion=datos.descripcion,
        precio=datos.precio,
        stock=datos.stock,
        imagen_url=datos.imagen_url,
        ficha_tecnica=datos.ficha_tecnica,
        oferta=datos.oferta,
        nuevo=datos.nuevo,
        id_categoria=id_categoria,
        id_proveedor=id_proveedor,
    )
    db.add(producto)
    db.commit()
    db.refresh(producto)
    return producto


@router.put("/{id_producto}", response_model=schemas.ProductoOut)
def actualizar(id_producto: int, datos: schemas.ProductoUpdate, db: Session = Depends(get_db)):
    producto = db.get(models.Producto, id_producto)
    if not producto:
        raise HTTPException(404, "Producto no encontrado")

    id_categoria = datos.categoria_id()
    if id_categoria is not None:
        if not db.get(models.Categoria, id_categoria):
            raise HTTPException(404, "La categoría indicada no existe")
        producto.id_categoria = id_categoria

    id_proveedor = datos.proveedor_id()
    if id_proveedor is not None:
        if not db.get(models.Proveedor, id_proveedor):
            raise HTTPException(404, "El proveedor indicado no existe")
        producto.id_proveedor = id_proveedor

    campos = datos.model_dump(
        exclude_unset=True,
        exclude={"categoria", "proveedor", "id_categoria", "id_proveedor"},
    )
    for campo, valor in campos.items():
        setattr(producto, campo, valor)

    db.commit()
    db.refresh(producto)
    return producto


@router.delete("/{id_producto}", status_code=204)
def eliminar(id_producto: int, db: Session = Depends(get_db)):
    producto = db.get(models.Producto, id_producto)
    if not producto:
        raise HTTPException(404, "Producto no encontrado")
    db.delete(producto)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "No se puede eliminar: el producto aparece en ventas")
