from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/proveedores", tags=["proveedores"])


@router.get("", response_model=list[schemas.ProveedorOut])
def listar(db: Session = Depends(get_db)):
    return db.scalars(select(models.Proveedor).order_by(models.Proveedor.id_proveedor)).all()


@router.post("", response_model=schemas.ProveedorOut, status_code=201)
def crear(datos: schemas.ProveedorCreate, db: Session = Depends(get_db)):
    proveedor = models.Proveedor(**datos.model_dump())
    db.add(proveedor)
    db.commit()
    db.refresh(proveedor)
    return proveedor


@router.delete("/{id_proveedor}", status_code=204)
def eliminar(id_proveedor: int, db: Session = Depends(get_db)):
    proveedor = db.get(models.Proveedor, id_proveedor)
    if not proveedor:
        raise HTTPException(404, "Proveedor no encontrado")
    db.delete(proveedor)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "No se puede eliminar: tiene productos asociados")
