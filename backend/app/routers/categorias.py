import re
import unicodedata

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/categorias", tags=["categorías"])


def generar_slug(nombre: str) -> str:
    """Convierte 'Tarjeta Gráfica / GPU' en 'tarjeta_grafica_gpu'."""
    sin_acentos = unicodedata.normalize("NFKD", nombre).encode("ascii", "ignore").decode()
    return re.sub(r"_+", "_", re.sub(r"[^a-z0-9]+", "_", sin_acentos.lower())).strip("_")


@router.get("", response_model=list[schemas.CategoriaOut])
def listar(db: Session = Depends(get_db)):
    return db.scalars(select(models.Categoria).order_by(models.Categoria.id_categoria)).all()


@router.post("", response_model=schemas.CategoriaOut, status_code=201)
def crear(datos: schemas.CategoriaCreate, db: Session = Depends(get_db)):
    categoria = models.Categoria(
        nombre=datos.nombre,
        slug=datos.slug or generar_slug(datos.nombre),
    )
    db.add(categoria)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Ya existe una categoría con ese nombre")
    db.refresh(categoria)
    return categoria


@router.delete("/{id_categoria}", status_code=204)
def eliminar(id_categoria: int, db: Session = Depends(get_db)):
    categoria = db.get(models.Categoria, id_categoria)
    if not categoria:
        raise HTTPException(404, "Categoría no encontrada")
    db.delete(categoria)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "No se puede eliminar: tiene productos asociados")
