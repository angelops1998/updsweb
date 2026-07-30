from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/clientes", tags=["clientes"])


@router.get("", response_model=list[schemas.ClienteOut])
def listar(db: Session = Depends(get_db)):
    return db.scalars(select(models.Cliente).order_by(models.Cliente.id_cliente)).all()


@router.get("/{id_cliente}", response_model=schemas.ClienteOut)
def obtener(id_cliente: int, db: Session = Depends(get_db)):
    cliente = db.get(models.Cliente, id_cliente)
    if not cliente:
        raise HTTPException(404, "Cliente no encontrado")
    return cliente


@router.post("", response_model=schemas.ClienteOut, status_code=201)
def crear(datos: schemas.ClienteCreate, db: Session = Depends(get_db)):
    # El formulario del checkout puede mandar el email vacío; se guarda como
    # NULL para no chocar con la restricción UNIQUE si hay más de uno así.
    valores = datos.model_dump()
    if not valores.get("email"):
        valores["email"] = None
    cliente = models.Cliente(**valores)
    db.add(cliente)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Ya existe un cliente con ese email")
    db.refresh(cliente)
    return cliente


@router.delete("/{id_cliente}", status_code=204)
def eliminar(id_cliente: int, db: Session = Depends(get_db)):
    cliente = db.get(models.Cliente, id_cliente)
    if not cliente:
        raise HTTPException(404, "Cliente no encontrado")
    db.delete(cliente)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "No se puede eliminar: el cliente tiene ventas registradas")
