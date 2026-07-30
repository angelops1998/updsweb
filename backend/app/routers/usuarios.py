import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/usuarios", tags=["usuarios"])
auth = APIRouter(tags=["auth"])


@auth.post("/login", response_model=schemas.LoginResponse)
def login(datos: schemas.LoginRequest, db: Session = Depends(get_db)):
    """Login simple para el trabajo práctico.

    Compara la clave en texto plano porque así está cargada en la base
    (es un trabajo de evaluación). El `token` que se devuelve es un valor
    al azar que el front guarda en la sesión: sirve para que el flujo de
    login funcione, pero no es una autenticación real. En una app de
    producción se usaría bcrypt para la clave y JWT firmado para el token.
    """
    usuario = db.scalar(select(models.Usuario).where(models.Usuario.email == datos.email))
    if not usuario or usuario.clave != datos.password:
        raise HTTPException(401, "Email o contraseña incorrectos")
    return schemas.LoginResponse(usuario=usuario, token=secrets.token_hex(16))


@router.get("", response_model=list[schemas.UsuarioOut])
def listar(db: Session = Depends(get_db)):
    return db.scalars(select(models.Usuario).order_by(models.Usuario.id_usuario)).all()


@router.post("", response_model=schemas.UsuarioOut, status_code=201)
def crear(datos: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    usuario = models.Usuario(
        nombre=datos.nombre,
        email=datos.email,
        clave=datos.password,
        rol=datos.rol,
    )
    db.add(usuario)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Ya existe un usuario con ese email")
    db.refresh(usuario)
    return usuario
